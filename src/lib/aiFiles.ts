import type { Content } from "@/dto/project.dto";

export function extractProjectFiles(markdown: string): Partial<Content> {
  const files: Partial<Content> = {};
  for (const match of markdown.matchAll(/^```(html|css|javascript|js)(?=[:\s])[^\n]*\n([\s\S]*?)^```/gim)) {
    const language = match[1].toLowerCase();
    const file = language === "html" ? "index.html" : language === "css" ? "style.css" : "script.js";
    files[file] = match[2].trim();
  }
  return files;
}
