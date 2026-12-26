export function libraryPreview(library: "dayjs" | "lodash", version: string, code: string) {
  const prefix = process.env.NEXT_PUBLIC_ASSET_PREFIX || "";
  const script = `${prefix}/libraries/${library}/${version}/${library}.min.js`;
  return `<!doctype html>
<html>
  <head>
    <script>
      function report(message) {
        parent.postMessage({ type: "console", message }, "*");
      }
      window.addEventListener("error", event => report(event.message || "Script error"));
      const log = console.log.bind(console);
      console.log = (...args) => {
        report(args.join(" "));
        log(...args);
      };
    </script>
    <script src="${script}" onerror="report('Could not load ${library}.')"></script>
  </head>
  <body><script>
    (function () {
      ${code}
    })();
  </script></body>
</html>`;
}
