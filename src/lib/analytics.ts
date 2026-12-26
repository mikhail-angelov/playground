type Goal =
  | "practice_run"
  | "practice_pass"
  | "arcade_code_edit"
  | "game_start"
  | "challenge_start"
  | "game_win"
  | "level_edit"
  | "level_test"
  | "level_share"
  | "editor_open"
  | "code_edit"
  | "preview_run"
  | "draft_restore"
  | "project_fork"
  | "login_request"
  | "login_success"
  | "project_publish"
  | "publish_error"
  | "share_copy"
  | "ai_request"
  | "ai_apply"
  | "tool_use";

type Tool = "json" | "md" | "dayjs" | "lodash" | "image" | "3d";
type Metrika = ((...args: unknown[]) => void) & { a?: unknown[][]; l?: number };

declare global {
  interface Window {
    ym?: Metrika;
  }
}

let counter = 0;
let lastPage = "";

export function startAnalytics(id: number) {
  if (counter || !id || location.hostname !== "js2go.ru") return;
  if (!window.ym) {
    const queue: Metrika = (...args) => {
      queue.a?.push(args);
    };
    queue.a = [];
    queue.l = Date.now();
    window.ym = queue;
    const script = document.createElement("script");
    script.async = true;
    script.referrerPolicy = "origin";
    script.src = "https://mc.yandex.ru/metrika/tag.js?id=" + id;
    document.head.appendChild(script);
  }
  counter = id;
  window.ym(id, "init", {
    defer: true,
    url: location.origin + pagePath(location.pathname),
    referrer: document.referrer ? new URL(document.referrer).origin : "",
    clickmap: false,
    webvisor: false,
    trackLinks: false,
    disableYtm: true,
    accurateTrackBounce: true,
  });
}

export function stopAnalytics() {
  if (counter) window.ym?.(counter, "destruct");
  counter = 0;
  lastPage = "";
}

// Never send draft identifiers, project names, auth queries, or arbitrary paths.
function pagePath(path: string) {
  if (/^\/(draft|project)\//.test(path)) return "/editor";
  if (path === "/practice" || path.startsWith("/practice/")) return "/practice";
  if (path.startsWith("/view/")) return "/view";
  if (path === "/" || /^\/(top|my|arcade|json|dayjs|lodash|3d|image|md|signup)$/.test(path)) return path;
  return "/other";
}

export function pageView(path: string) {
  if (!counter) return;
  const page = pagePath(path);
  if (page === lastPage) return;
  const referer = lastPage || (document.referrer ? new URL(document.referrer).origin : "");
  window.ym?.(counter, "hit", location.origin + page, { title: "JS2Go " + page, referer });
  lastPage = page;
}

export function goal(name: Goal, tool?: Tool) {
  if (!counter) return false;
  window.ym?.(counter, "reachGoal", name, tool ? { tool } : {});
  return true;
}
