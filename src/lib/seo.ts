import type { Metadata } from "next";
import { problems, type Slug } from "@/app/practice/problems";

// The Docker image is built before the production environment is injected.
export const site = "https://js2go.ru";

const exercises = Object.fromEntries(
  problems.map(({ slug, title, prompt }) => [
    `/practice/${slug}`,
    { title: title + " · JavaScript practice", description: prompt },
  ]),
) as Record<`/practice/${Slug}`, { title: string; description: string }>;

export const pages = {
  "/": {
    title: "Online HTML, CSS and JavaScript Playground",
    description:
      "Write HTML, CSS and JavaScript online. Run code with live preview, check errors, save local drafts and publish a project with a shareable link.",
  },
  "/practice": {
    title: "JavaScript Interview Practice",
    description:
      "Solve JavaScript interview problems in your browser. Practice arrays, sorting, hash maps and graphs with instant tests, hints and performance feedback.",
  },
  ...exercises,
  "/arcade": {
    title: "Firefly Trail — Play and Make a Maze Game",
    description:
      "Play a maze on your phone or keyboard, build your own level without code and send a playable challenge to a friend. No account needed.",
  },
  "/top": {
    title: "JavaScript, HTML and CSS Project Gallery",
    description:
      "Explore recent frontend projects on JS2Go. View the source, run a live example or fork a project to try your own changes.",
  },
  "/json": {
    title: "Online JSON Formatter and Validator",
    description:
      "Paste JSON to check for syntax errors and format it with indentation. Compare your input and the formatted result side by side in your browser.",
  },
  "/md": {
    title: "Online Markdown Editor with Live Preview",
    description:
      "Write Markdown and preview headings, lists, code blocks and Pintora diagrams side by side in the browser.",
  },
  "/dayjs": {
    title: "Day.js Playground and Date Formatter",
    description:
      "Run JavaScript with Day.js already loaded. Experiment with date formatting and time calculations and see the console output as you edit.",
  },
  "/lodash": {
    title: "Lodash Playground for JavaScript",
    description:
      "Try Lodash functions on arrays, strings and objects in a browser editor with type hints and console output. No installation needed.",
  },
  "/image": {
    title: "Online Image Editor for Text, Shapes and PNG Export",
    description:
      "Arrange images, add text and shapes, adjust layers and export your design as a PNG in the JS2Go browser image editor.",
  },
  "/3d": {
    title: "Online 3D Editor and STL / OBJ Viewer",
    description:
      "Open STL or OBJ models, add simple 3D shapes and adjust objects in an interactive browser workspace.",
  },
};

export function pageMetadata(path: keyof typeof pages): Metadata {
  const page = pages[path];
  const title = page.title + " | JS2Go";
  const image = { url: "/og-image.png", width: 1200, height: 630, alt: "JS2Go browser playground" };
  return {
    ...page,
    title: { absolute: title },
    alternates: { canonical: path },
    robots: { index: true, follow: true },
    openGraph: { ...page, title, type: "website", siteName: "JS2Go", url: path, images: [image] },
    twitter: { ...page, title, card: "summary_large_image", images: [image] },
  };
}
