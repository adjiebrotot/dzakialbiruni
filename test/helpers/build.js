import { execFile } from "node:child_process";
import { mkdir, mkdtemp, readFile, readdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { DomUtils, parseDocument } from "htmlparser2";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const run = promisify(execFile);

export const tempDir = () => mkdtemp(path.join(tmpdir(), "dzaki-site-"));

/** Writes { "pages/a.md": "text" } into a new folder. */
export async function contentFolder(files) {
  const dir = await tempDir();
  await addFiles(dir, files);
  return dir;
}

export async function addFiles(dir, files) {
  for (const [name, text] of Object.entries(files)) {
    await mkdir(path.dirname(path.join(dir, name)), { recursive: true });
    await writeFile(path.join(dir, name), text);
  }
}

/** Runs a full Eleventy build and returns the files it made. */
export async function buildSite({ contentDir, prefix = "/", siteUrl = "" } = {}) {
  const output = await tempDir();
  const env = { ...process.env, PATH_PREFIX: prefix, SITE_URL: siteUrl, GITHUB_ACTIONS: "" };
  if (contentDir) env.CONTENT_DIR = contentDir;
  const { stdout } = await run(process.execPath, ["node_modules/@11ty/eleventy/cmd.cjs", `--output=${output}`], { cwd: ROOT, env });

  const entries = await readdir(output, { recursive: true, withFileTypes: true });
  const files = new Set(entries.filter((e) => e.isFile())
    .map((e) => path.relative(output, path.join(e.parentPath, e.name)).split(path.sep).join("/")));
  const read = (file) => readFile(path.join(output, file), "utf8");
  return { output, files, log: stdout, read, page: async (file) => readPage(await read(file)) };
}

export function readPage(html) {
  const dom = parseDocument(html);
  const all = (name) => DomUtils.getElementsByTagName(name, dom, true);
  const meta = (key) => all("meta").find((m) => m.attribs.name === key || m.attribs.property === key)?.attribs.content;
  return {
    html, dom, all, meta,
    title: DomUtils.textContent(all("title")[0]),
    canonical: all("link").find((l) => l.attribs.rel === "canonical")?.attribs.href,
    ids: new Set(DomUtils.find((n) => n.attribs?.id, dom, true, Infinity).map((n) => n.attribs.id)),
    idList: DomUtils.find((n) => n.attribs?.id, dom, true, Infinity).map((n) => n.attribs.id),
    jsonLd: all("script").filter((s) => s.attribs.type === "application/ld+json").flatMap((s) => JSON.parse(DomUtils.textContent(s))["@graph"]),
    text: DomUtils.innerText(all("main")).replace(/\s+/g, " "),
  };
}
