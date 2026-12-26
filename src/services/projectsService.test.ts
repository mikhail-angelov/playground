import { createTestDb } from "@/test/sqliteTestUtils";
import * as projectsService from "./projectsService";
import { users, projects } from "@/db/schema";
import { generatePreviewHtml } from "./projectsService";
import ejs from "ejs";
import { uploadFileToS3 } from "./s3Service";

// Mock the EJS module to use the actual implementation
jest.mock("ejs", () => ({
  render: jest.requireActual("ejs").render,
  renderFile: jest.fn(),
}));

// Mock S3 upload to avoid S3_BUCKET errors
jest.mock("./s3Service", () => ({
  ...jest.requireActual("./s3Service"),
  uploadFileToS3: jest.fn().mockResolvedValue("mocked-key"),
}));

describe("projectsService", () => {
  let db: ReturnType<typeof createTestDb>["db"];

  beforeEach(() => {
    ({ db } = createTestDb());
    // Insert a user and a project for testing
    db.insert(users).values({ id: 1, email: "test@example.com" }).run();
    db.insert(projects)
      .values({
        id: 1,
        name: "Test Project",
        userId: 1,
        image: null,
        projectId: "abc123",
        email: "test@example.com",
        tags: [],
      })
      .run();
  });

  it("getBestProjectsWithDb returns projects", () => {
    const result = projectsService.getBestProjectsWithDb(db, 1);
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe("Test Project");
  });

  it("getBestProjectsWithDb returns empty if no projects", () => {
    // Clear projects table
    db.run("DELETE FROM projects");
    const result = projectsService.getBestProjectsWithDb(db, 1);
    expect(result).toHaveLength(0);
  });

  it("getMyProjectsWithDb returns user projects", () => {
    const result = projectsService.getMyProjectsWithDb(db, 1);
    expect(result).toHaveLength(1);
    expect(result[0].userEmail).toBe("test@example.com");
  });

  it("getMyProjectsWithDb returns empty for unknown user", () => {
    const result = projectsService.getMyProjectsWithDb(db, 999);
    expect(result).toHaveLength(0);
  });

  it("upload creates a new project and returns the selected revision", async () => {
    // Insert a new user
    db.insert(users).values({ id: 2, email: "user2@example.com" }).run();
    const projectId = "newproj123";
    const result = await projectsService.upload({
      name: "New Project",
      projectId,
      content: { "index.html": "<h1>Hello</h1>" },
      image: Buffer.from("test").toString("base64"),
      userId: 2,
      email: "user2@example.com",
      tags: ["tag1"],
      dbInstance: db,
    });
    expect(result.revision).toBeTruthy();
    expect(result.projectId).toBe(projectId);
    const fetched = projectsService.getPublication(projectId, db)!;
    expect(fetched.revision).toBe(result.revision);
    expect(fetched.name).toBe("New Project");
    expect(fetched.projectId).toBe(projectId);
    expect(fetched.email).toBe("user2@example.com");
  });

  it("upload throws if projectId exists for another user", async () => {
    // Insert a second user
    db.insert(users).values({ id: 3, email: "other@example.com" }).run();
    // Try to upload with existing projectId but different userId
    await expect(
      projectsService.upload({
        name: "Dup Project",
        projectId: "abc123",
        content: { "index.html": "<h1>Dup</h1>" },
        image: Buffer.from("test").toString("base64"),
        userId: 3,
        email: "other@example.com",
        tags: ["dup"],
        dbInstance: db,
      }),
    ).rejects.toThrow("File with the same key already exists for another user");
  });

  it("renames a project by publishing a complete revision", async () => {
    const content = { "index.html": "Hello", "style.css": "", "script.js": "" };
    const fetchProject = jest.spyOn(global, "fetch").mockResolvedValueOnce(Response.json({ content }));
    try {
      const result = await projectsService.renameProject("abc123", 1, "Updated Name", db);
      const updated = projectsService.getPublication("abc123", db);
      expect(updated).toMatchObject({ name: "Updated Name", revision: result.revision });
    } finally {
      fetchProject.mockRestore();
    }
  });

  it("cannot rename a missing project", async () => {
    await expect(projectsService.renameProject("notfound", 1, "Nope", db)).rejects.toBeInstanceOf(
      projectsService.ProjectOwnershipError,
    );
    expect(projectsService.getPublication("notfound", db)).toBeUndefined();
  });

  it("upload throws if required fields are missing", async () => {
    await expect(
      projectsService.upload({
        // missing name, projectId, content, image, userId, email, tags
        name: "",
        projectId: "",
        content: {},
        image: "",
        // @ts-expect-error Exercise invalid runtime input.
        userId: undefined,
        email: "",
        tags: [],
        dbInstance: db,
      }),
    ).rejects.toThrow();
  });

  it("confirms a lost response only for the winning snapshot, including cover and tags", async () => {
    const input = {
      dbInstance: db, userId: 1, email: "test@example.com", projectId: "lost-response",
      name: "Published", content: { "index.html": "Hello" }, tags: ["telegram"], image: "cover",
    };
    const accepted = await projectsService.upload(input);
    const calls = jest.mocked(uploadFileToS3).mock.calls.length;
    await expect(projectsService.upload({ ...input, reconcileOnly: true })).resolves.toEqual(accepted);
    await expect(projectsService.upload(input)).resolves.toEqual(accepted);
    for (const changes of [{ name: "Other" }, { tags: [] }, { image: "new" }, { content: { "index.html": "Different" } }]) {
      await expect(projectsService.upload({ ...input, ...changes })).rejects.toBeInstanceOf(projectsService.PublicationConflict);
    }
    expect(uploadFileToS3).toHaveBeenCalledTimes(calls);
  });

  it("keeps the previous revision when staging a new file fails", async () => {
    const input = {
      projectId: "abc123",
      name: "New name",
      dbInstance: db,
      tags: [],
      userId: 1,
      email: "test@example.com",
      content: { "index.html": "New" },
      image: "data:image/png;base64,AA==",
    };
    const put = jest.mocked(uploadFileToS3);
    for (let failure = 1; failure <= 3; failure++) {
      for (let i = 1; i < failure; i++) put.mockResolvedValueOnce("staged");
      put.mockRejectedValueOnce(new Error("Upload failed"));
      await expect(projectsService.upload(input)).rejects.toThrow("Upload failed");
      expect(projectsService.getPublication("abc123", db)).toMatchObject({
        name: "Test Project",
        revision: null,
      });
    }
  });

  it("selects just one concurrent first publication and one update per revision", async () => {
    const input = {
      projectId: "same",
      name: "Example",
      dbInstance: db,
      tags: [],
      userId: 1,
      email: "test@example.com",
      content: { "index.html": "Example" },
    };
    for (const previousRevision of [null, "current"]) {
      const base = previousRevision && projectsService.getPublication("same", db)!.revision;
      const outcomes = await Promise.allSettled(
        ["a", "b"].map((name) => projectsService.upload({ ...input, name, previousRevision: base })),
      );
      const winners = outcomes.filter((outcome) => outcome.status === "fulfilled");
      expect(winners).toHaveLength(1);
      expect(outcomes.find((outcome) => outcome.status === "rejected")?.reason).toBeInstanceOf(
        projectsService.PublicationConflict,
      );
      expect(projectsService.getPublication("same", db)?.revision).toBe(winners[0].value.revision);
    }
  });

  it("rejects a missing project ID", () => {
    expect(() => projectsService.getPublication("", db)).toThrow("Missing project ID");
  });

  it("upload handles invalid base64 image string gracefully", async () => {
    db.insert(users).values({ id: 4, email: "imgfail@example.com" }).run();
    const projectId = "imgfail123";
    await expect(
      projectsService.upload({
        name: "Bad Image",
        projectId,
        content: { "index.html": "<h1>Bad</h1>" },
        image: "not_base64",
        userId: 4,
        email: "imgfail@example.com",
        tags: ["fail"],
        dbInstance: db,
      }),
    ).resolves.toBeDefined();
    const fetched = projectsService.getPublication(projectId, db)!;
    expect(fetched.name).toBe("Bad Image");
  });
});

describe("generatePreviewHtml", () => {
  // Example template string for testing (simplified)
  const previewTemplate = `
<html>
  <head>
    <title><%= name %></title>
    <style><%- cssContent %></style>
  </head>
  <body>
    <div id="project-content"><%- htmlContent %></div>
    <script><%- jsContent %></script>
  </body>
</html>
`;

  beforeAll(() => {
    // Patch ejs.renderFile to use our test template string
    (ejs.renderFile as jest.Mock).mockImplementation((_, data) =>
      Promise.resolve(ejs.render(previewTemplate, data)),
    );
  });

  it("should generate HTML with embedded content", async () => {
    const result = await generatePreviewHtml({
      name: "Test Project",
      projectId: "abc123",
      content: {
        "index.html": "<h1>Hello World</h1>",
        "style.css": "body { background: #fff; }",
        "script.js": "console.log('Hello');",
      },
    });

    expect(result).toContain("<title>Test Project</title>");
    expect(result).toContain("<h1>Hello World</h1>");
    expect(result).toContain("body { background: #fff; }");
    expect(result).toContain("console.log('Hello');");
    expect(result).toContain('<div id="project-content"><h1>Hello World</h1></div>');
  });

  it("should handle missing content gracefully", async () => {
    const result = await generatePreviewHtml({
      name: "Empty Project",
      projectId: "empty123",
      content: {},
    });

    expect(result).toContain("<title>Empty Project</title>");
    expect(result).toContain('<div id="project-content"></div>');
  });
});
