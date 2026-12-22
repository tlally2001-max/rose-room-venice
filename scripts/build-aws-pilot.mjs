import { readFile, writeFile, mkdir, cp, stat } from "node:fs/promises";
import path from "node:path";
import assert from "node:assert/strict";

const root = process.cwd();
const out = path.join(root, "aws-pilot-dist");
const read = (name) => readFile(path.join(root, name), "utf8");
const [originalHtml, originalJs, css] = await Promise.all(["index.html", "app.js", "styles.css"].map(read));

function replaceOnce(source, needle, replacement) {
  assert.equal(source.split(needle).length, 2, "Expected one occurrence: " + needle);
  return source.replace(needle, () => replacement);
}

let html = replaceOnce(originalHtml, "<head>", '<head>\n  <meta name="robots" content="noindex,nofollow,noarchive">');
const structured = /<script type="application\/ld\+json">[\s\S]*?<\/script>/g;
assert.equal([...html.matchAll(structured)].length, 1, "Review structured data before publishing a pilot");
html = html.replace(structured, "");
const contactLinks = /href="(?:mailto:events@roseroom\.space|tel:\+14242727011)"/g;
assert.equal([...html.matchAll(contactLinks)].length, 4, "Contact links changed; review pilot safety");
html = html.replace(contactLinks, 'href="#pilot-contact-note" title="Contact disabled in AWS pilot"');
html = replaceOnce(html, '<form class="inquiry-form reveal" data-inquiry-form>', '<form class="inquiry-form reveal" method="dialog" data-inquiry-form>');
html = replaceOnce(html, '<button class="form-submit magnetic" type="submit">', '<button class="form-submit magnetic" type="submit" disabled>');
html = replaceOnce(html, "Start the conversation", "Preview test inquiry");
html = replaceOnce(html, '<p class="form-note">This opens a pre-filled email to the Rose Room team.</p>', '<p class="form-note" id="pilot-contact-note" role="status" aria-live="polite">AWS test site: use fictional details only. Inquiry, email and phone sending are disabled.</p><pre data-pilot-preview hidden class="pilot-preview"></pre>');

const oldSend = originalJs.split("\n").find(line => line.includes("window.location.href = ") && line.includes("mailto:events@roseroom.space"));
assert.ok(oldSend, "Original inquiry send code changed; review before publishing");
const localPreview = [
  "  const status = event.currentTarget.querySelector('#pilot-contact-note');",
  "  const preview = event.currentTarget.querySelector('[data-pilot-preview]');",
  "  status.textContent = 'Test successful. Your inquiry was previewed locally; no email was sent.';",
  "  preview.textContent = subject + '\\n\\n' + body;",
  "  preview.hidden = false;"
].join("\n");
let js = replaceOnce(originalJs, oldSend, localPreview);
js = replaceOnce(js, "document.querySelector('[data-year]').textContent", "document.querySelector('[data-inquiry-form] button[type=submit]').disabled = false;\n\ndocument.querySelector('[data-year]').textContent");
assert.ok(!/mailto:|tel:\+/i.test(html + js), "A pilot must not expose live contact actions");
assert.match(html, /noindex,nofollow,noarchive/);
assert.match(html, /method="dialog"/);
assert.match(js, /no email was sent/);
const pilotCss = css + "\n.pilot-preview { white-space: pre-wrap; overflow-wrap: anywhere; padding: 12px; border: 1px solid currentColor; font-family: inherit; font-size: .9rem; }\n";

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
