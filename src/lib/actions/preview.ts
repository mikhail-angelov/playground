import type { Content } from "@/dto/project.dto";

// Keep the bridge separate so syntax errors in the user's script can be reported.
const bridge = `<script>
(() => {
  function send(level, message, line) {
    parent.postMessage({ type: 'console', level, message: message.slice(0, 4000), line }, '*');
  }
  for (const level of ['log', 'info', 'warn', 'error']) {
    const original = console[level];
    console[level] = (...args) => {
      original.apply(console, args);
      send(level, args.map(value => {
        if (value instanceof Error) return value.message;
        try { return typeof value === 'object' ? JSON.stringify(value) : String(value); }
        catch { return '[Object]'; }
      }).join(' '));
    };
  }
  addEventListener('error', event => {
    send('error', event.message || 'Script error', event.filename === location.href ? event.lineno : undefined);
  });
  addEventListener('unhandledrejection', event => send('error', String(event.reason)));
})();
</script>`;

export function projectBody(files: Partial<Content>) {
  const script = (files["script.js"] ?? "").replace(/<\/script/gi, "<\\/script");
  return `<div id="project-content">${files["index.html"] ?? ""}</div>
<script>
${script}
</script>`;
}

export function composePreview(files: Content) {
  const head = `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<style>#project-content{display:contents}</style>
<style>${files["style.css"]}</style>
${bridge}</head><body>`;
  const html = head + projectBody(files) + "</body></html>";
  const offset = (head + files["index.html"]).split(/\r\n?|\n/).length + 1;
  return { html, offset };
}
