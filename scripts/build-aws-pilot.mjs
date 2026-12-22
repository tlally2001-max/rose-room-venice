import { readFile, writeFile, mkdir, cp, stat } from "node:fs/promises";
import path from "node:path";
import assert from "node:assert/strict";

// Preview markup itself is safe, even if Amplify uses buildless hosting.
const root = process.cwd();
const out = path.join(root, "aws-pilot-dist");
const read = (name) => readFile(path.join(root, name), "utf8");
const [html, js, pilotCss] = await Promise.all(["index.html", "app.js", "styles.css"].map(read));
assert.ok(!/mailto:|tel:\+/i.test(html + js), "A pilot must not expose live contact actions");
assert.match(html, /noindex,nofollow,noarchive/);
assert.match(html, /method="dialog"/);
assert.match(js, /no email was sent/);
const originalHtml = html, originalJs = js, css = pilotCss;

// Publish only the files actually referenced by the website, never the repository itself.
const assetPattern = /assets\/[a-zA-Z0-9_.\/-]+\.(?:avif|webp|png|jpg|jpeg|gif|svg|mp4|woff2?)/g;
const assets = [...new Set((originalHtml + "\n" + originalJs + "\n" + css).match(assetPattern) || [])].sort();
assert.ok(assets.length > 0, "No assets found");
for (const asset of assets) {
  assert.ok(!asset.split("/").includes(".."), "Invalid asset path");
  const info = await stat(path.join(root, asset));
  assert.ok(info.isFile() && info.size > 0, "Missing or empty asset: " + asset);
}
await mkdir(out, { recursive: true });
for (const [name, content] of Object.entries({ "index.html": html, "app.js": js, "styles.css": pilotCss })) {
  await writeFile(path.join(out, name), content);
}
for (const asset of assets) {
  const dest = path.join(out, asset);
  await mkdir(path.dirname(dest), { recursive: true });
  await cp(path.join(root, asset), dest);
}
console.log("Rose Room AWS pilot built and verified: 3 site files, " + assets.length + " referenced media files. No live contact actions.");
