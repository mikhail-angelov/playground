export interface Content {
  "index.html": string;
  "style.css": string;
  "script.js": string;
}

export const contentFiles = ["index.html", "style.css", "script.js"] as (keyof Content)[];
