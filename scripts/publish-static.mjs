import { readdir, readFile } from "node:fs/promises";
import { extname } from "node:path";
import { gzipSync } from "node:zlib";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

const bucket = "js2go-static";
const endpoint = "https://storage.yandexcloud.net";
const s3 = new S3Client({ endpoint, region: "ru-central1", requestChecksumCalculation: "WHEN_REQUIRED" });
const types = {
  ".js": "application/javascript",
  ".mjs": "application/javascript",
  ".css": "text/css",
  ".ts": "text/plain",
  ".txt": "text/plain",
  ".ttf": "font/ttf",
  ".woff2": "font/woff2",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

async function upload(directory, prefix, cacheControl) {
  const entries = await readdir(directory, { recursive: true, withFileTypes: true });
  const files = entries.filter(entry => entry.isFile());
  for (const file of files) {
    const path = `${file.parentPath}/${file.name}`;
    const extension = extname(path);
    if (!types[extension]) throw new Error(`Unknown content type for ${path}`);
    const compress = [".js", ".mjs", ".css", ".ts", ".txt", ".svg"].includes(extension);
    const data = await readFile(path);
    await s3.send(new PutObjectCommand({
      Bucket: bucket,
      Key: prefix + path.slice(directory.length),
      Body: compress ? gzipSync(data) : data,
      ContentEncoding: compress ? "gzip" : undefined,
      ContentType: types[extension],
      CacheControl: cacheControl,
    }));
  }
  console.log(`Published ${files.length} files to ${bucket}/${prefix}`);
}

await upload("public/types", "types", "public, max-age=3600");
await upload("public/monaco", "monaco", "public, max-age=31536000, immutable");
await upload("public/libraries", "libraries", "public, max-age=31536000, immutable");
await upload("public/quickjs", "quickjs", "public, max-age=31536000, immutable");
await upload(".next/static", "_next/static", "public, max-age=31536000, immutable");
