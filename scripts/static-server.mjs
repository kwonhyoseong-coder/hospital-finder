import {
  createReadStream,
  existsSync,
  lstatSync,
  realpathSync,
  statSync,
} from "node:fs";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const types = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
};

export function resolveStaticRequest(
  root,
  requestUrl,
  reactServerComponent = false,
) {
  let pathname;
  try {
    pathname = decodeURIComponent(requestUrl.split(/[?#]/u, 1)[0] ?? "/");
  } catch {
    return null;
  }
  if (
    pathname.includes("\\") ||
    pathname.split("/").includes("..") ||
    pathname.includes("\0")
  )
    return null;
  const relative = pathname.replace(/^\/+/, "");
  const candidates =
    relative === ""
      ? [reactServerComponent ? "index.txt" : "index.html"]
      : extname(relative)
        ? [relative]
        : reactServerComponent
          ? [`${relative}.txt`]
          : [`${relative}.html`, `${relative}/index.html`];
  const resolvedRoot = resolve(root);
  if (!existsSync(resolvedRoot) || lstatSync(resolvedRoot).isSymbolicLink())
    return null;
  const realRoot = realpathSync(resolvedRoot);
  const boundary = realRoot + sep;
  for (const candidate of candidates) {
    const absolute = resolve(realRoot, candidate);
    if (
      !absolute.startsWith(boundary) ||
      !existsSync(absolute) ||
      !statSync(absolute).isFile()
    )
      continue;
    let cursor = realRoot;
    let linked = false;
    for (const segment of candidate.split(/[\\/]/u)) {
      cursor = resolve(cursor, segment);
      if (lstatSync(cursor).isSymbolicLink()) {
        linked = true;
        break;
      }
    }
    if (linked || !realpathSync(absolute).startsWith(boundary)) continue;
    return absolute;
  }
  return null;
}

export function createStaticServer(root) {
  return createServer((request, response) => {
    const requestUrl = request.url ?? "/";
    const reactServerComponent =
      request.headers.rsc === "1" ||
      new URL(requestUrl, "http://localhost").searchParams.has("_rsc");
    const file = resolveStaticRequest(root, requestUrl, reactServerComponent);
    const selected = file ?? resolve(root, "404.html");
    if (!existsSync(selected)) {
      response.writeHead(404).end("Not found");
      return;
    }
    response.writeHead(file ? 200 : 404, {
      "Content-Type": types[extname(selected)] ?? "application/octet-stream",
      "X-Content-Type-Options": "nosniff",
    });
    createReadStream(selected).pipe(response);
  });
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const root = resolve(process.cwd(), process.env.STATIC_ROOT ?? "out");
  const port = Number(process.env.PORT ?? "3000");
  createStaticServer(root).listen(port, "127.0.0.1", () =>
    console.log(`Static export ready on http://127.0.0.1:${port}`),
  );
}
