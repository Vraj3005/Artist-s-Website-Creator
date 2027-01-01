import http from "node:http";
import fs from "node:fs";
import path from "node:path";
const types = {
  html: "text/html",
  js: "text/javascript",
  css: "text/css",
  svg: "image/svg+xml",
  json: "application/json",
  jpg: "image/jpeg",
  webp: "image/webp",
  woff2: "font/woff2",
  md: "text/markdown; charset=utf-8",
};
const server = http.createServer((req, res) => {
  if (req.url === "/" && process.argv[3] === "study") {
    res.writeHead(302, {
      Location: "/prototypes/phase-11a2/site/a.html?study=1",
    });
    return res.end();
  }
  if (req.url === "/" && process.argv[3] === "editions") {
    res.writeHead(302, { Location: "/apps/product/#Templates" });
    return res.end();
  }
  let p =
    new URL(req.url, "http://localhost").pathname.slice(1) || "index.html";
  if (p.endsWith("/")) p += "index.html";
  if (
    !/^(index\.html$|docs\/|apps\/|packages\/|prototypes\/)/.test(p) ||
    p.includes("..") ||
    !fs.statSync(p, { throwIfNoEntry: false })?.isFile()
  ) {
    res.writeHead(404);
    return res.end();
  }
  res.setHeader(
    "Content-Type",
    types[path.extname(p).slice(1)] || "application/octet-stream",
  );
  fs.createReadStream(p).pipe(res);
});
server.listen(+(process.argv[2] || 8031), "127.0.0.1", () =>
  console.log("http://127.0.0.1:" + server.address().port + "/"),
);
