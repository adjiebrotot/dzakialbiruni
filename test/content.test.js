// What happens when someone who has never seen this repo uploads files to it.

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cp, readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import sharp from "sharp";
import { loadContent } from "../lib/content.js";
import { ROOT, addFiles, buildSite, contentFolder, tempDir } from "./helpers/build.js";

async function realContent() {
  const dir = await tempDir();
  await cp(path.join(ROOT, "content"), dir, { recursive: true });
  return dir;
}

test("uploading one bare MD file makes a complete page", async () => {
  const dir = await realContent();
  await addFiles(dir, { "pages/My Speaking.md": "# Speaking about payments\n\nDzaki Albiruni speaks about partnerships and payments in Indonesia and Australia.\n\n## Topics\n\nQRIS and partnerships." });
  const site = await buildSite({ contentDir: dir, siteUrl: "https://dzakialbiruni.com" });

  const page = await site.page("my-speaking/index.html");
  assert.equal(page.title, "Speaking about payments | Dzaki Albiruni");
  assert.match(page.meta("description"), /^Dzaki Albiruni speaks about/);
  assert.equal(page.jsonLd[0]["@type"], "WebPage");
  assert.equal(page.all("h1").length, 1);
  assert.match((await site.page("index.html")).html, /href="\/my-speaking\/"[\s\S]*?Speaking about payments/);
  assert.match(await site.read("sitemap.xml"), /\/my-speaking\/</);
  assert.match(await site.read("llms.txt"), /my-speaking\.md/);
  assert.match(await site.read("search.json"), /Speaking about payments/);
  assert.match(await site.read("my-speaking.md"), /^# Speaking about payments/);
});

test("messy uploads still publish, with a clear warning for each problem", async () => {
  const photo = await sharp({ create: { width: 3000, height: 2000, channels: 3, background: "#2C7DA0" } })
    .withExif({ IFD0: { Copyright: "secret-camera-data" } }).jpeg().toBuffer();
  const dir = await contentFolder({
    "site.md": "---\nname: Test Person\ndescription: A person used for testing this website, with a description that is long enough.\nemail: a@example.com\naddress: https://example.com\n---\n",
    "home/02-About.md": "Hello",
    "home/10-later.md": "Later",
    "home/01-start.md": "---\nstyle: intro\ntagline: Hi *there*\n---\n- **Role:** Tester\n",
    "images/My Photo.JPG": photo,
    "images/old.heic": "x",
    "images/broken.png": "not an image",
    "components/Fancy Box.html": '<section class="fancy" id="{{ id }}"><b>{{ name }}</b>{{#if photo}}<img src="{{ photo }}" alt="">{{/if}}{{ content }}<ul>{{#each items}}<li>{{ item }}</li>{{/each}}</ul></section><style>.fancy{color:red}</style><script>window.fancy=1</script>',
    "pages/no settings.md": "Just a sentence without a title.",
    "pages/broken.md": "---\ntitle: Never closed: a story\n\nBody text here.",
    "pages/style.md": "---\ntitle: Wrong style\nstyle: kards\n---\nText",
    "pages/pics.md": "# Pictures\n\n![A blue square](my photo.jpg)\n\n![](My Photo.JPG)\n\n![Gone](missing.png)\n\n<img src=\"images/My Photo.JPG\" alt=\"In HTML\">",
    "pages/links.md": "# Links\n\n[ok](pics.md) [ok2](/pics) [ok3](No Settings.md) [bad](nowhere.md)",
    "pages/html.md": "# HTML\n\n<div class=\"wrap\">\n\n**bold**\n\n    <p>indented</p>\n\nAfter",
    "pages/stray.md": "# Stray\n\n</div></article></main>\n\nStill inside the page.",
    "pages/blocks.md": "# Blocks\n\n::: fancy-box\nname: Jane <x>\nphoto: My Photo.JPG\n- one **1**\n- two\n:::\n\n::: fancy-box\nname: Two\n:::\n\n::: nope\nStill readable\n:::\n\n::: callout\nNever closed",
    "pages/heads.md": "# One\n\n# Two\n\n#### Deep",
    "pages/braces.md": "# Braces\n\n{{ this }} and {% that %} stay as text.",
    "pages/hidden.md": "---\ntitle: Secret page\nhidden: yes\n---\nPsst",
    "pages/post.md": "---\ntitle: A post\ndate: 2026-12-01\n---\nHello",
    "pages/index.md": "# Not the main page",
    "pages/empty.md": "",
    "pages/cv.pdf": "x",
  });
  const { messages } = await loadContent({ dir });
  const said = (file, pattern) => assert.ok(
    messages.some((m) => m.file === `content/${file}` && pattern.test(m.message)),
    `${file}: ${pattern}\n${messages.map((m) => `${m.file}: ${m.message}`).join("\n")}`,
  );
  said("images/old.heic", /JPG or PNG/);
  said("images/broken.png", /damaged/);
  said("pages/no settings.md", /no title/);
  said("pages/broken.md", /closing/);
  said("pages/style.md", /kards/);
  said("pages/pics.md", /missing\.png/);
  said("pages/pics.md", /no description/);
  said("pages/links.md", /nowhere\.md/);
  said("pages/html.md", /<div> that is never closed/);
  said("pages/stray.md", /<\/main> without a matching/);
  said("pages/blocks.md", /"nope"/);
  said("pages/blocks.md", /never closed/);
  said("pages/heads.md", /second main title/);
  said("pages/heads.md", /"Deep"/);
  said("pages/index.md", /index-2/);
  said("pages/cv.pdf", /isn't an MD file/);

  const site = await buildSite({ contentDir: dir });
  const page = (name) => site.page(`${name}/index.html`);

  assert.match((await page("no-settings")).text, /Just a sentence/);
  assert.equal((await page("broken")).all("h1")[0].children[0].data, "Never closed: a story");
  assert.match((await page("broken")).text, /Body text here/);

  const pics = await page("pics");
  const [first, , , inHtml] = pics.all("img").filter((img) => !img.parent.attribs.class?.includes("sidebar"));
  assert.deepEqual([first.attribs.src, first.attribs.width, first.attribs.height], ["/images/My%20Photo.JPG", "1600", "1067"]);
  assert.equal(inHtml.attribs.src, "/images/My%20Photo.JPG");
  const published = await readFile(path.join(site.output, "images/My Photo.JPG"));
  assert.equal((await sharp(published).metadata()).width, 1600);
  assert.ok(!published.includes("secret-camera-data"), "camera data is removed");

  const links = await page("links");
  for (const href of ["/pics/", "/no-settings/"]) assert.match(links.html, new RegExp(`href="${href}"`));

  const html = await page("html");
  assert.doesNotMatch(html.html, /Website made by/, "no credit without the setting");
  assert.ok(html.all("footer").length === 1 && html.all("strong").length === 1);
  assert.equal(html.all("pre").length, 0, "indented HTML isn't turned into code");
  assert.match((await page("stray")).text, /Still inside the page/, "a stray closing tag can't end the page early");

  const blocks = await page("blocks");
  assert.match(blocks.html, /<b>Jane &lt;x&gt;<\/b><img src="\/images\/My%20Photo\.JPG"/);
  assert.match(blocks.html, /<li>one <strong>1<\/strong><\/li><li>two<\/li>/);
  assert.equal(blocks.html.match(/\.fancy\{color:red\}/g).length, 1, "styles are added once");
  assert.ok(blocks.ids.has("fancy-box-block") && blocks.ids.has("fancy-box-block-2"));
  assert.match(blocks.text, /Still readable/);

  assert.equal((await page("heads")).all("h1").length, 1);
  assert.match((await page("braces")).text, /\{\{ this \}\} and \{% that %\}/);

  assert.equal((await page("hidden")).meta("robots"), "noindex");
  for (const file of ["index.html", "sitemap.xml", "llms.txt", "search.json"]) assert.doesNotMatch(await site.read(file), /Secret page|\/hidden\//i);
  assert.ok(!site.files.has("hidden.md"));

  assert.equal((await page("post")).jsonLd[0]["@type"], "Article");
  assert.match((await site.page("index.html")).text, /Test Person/);
  assert.ok(site.files.has("index-2/index.html") && site.files.has("empty/index.html"));

  const home = await site.page("index.html");
  assert.deepEqual(home.idList.filter((id) => ["start", "about", "later"].includes(id)), ["start", "about", "later"], "sections follow their numbers");
});

test("duplicate names: the file that was committed first keeps the address", async () => {
  const dir = await contentFolder({ "site.md": "name: T", "pages/My Projects.md": "# Old" });
  const git = (when, ...args) => execFileSync("git", args, {
    cwd: dir,
    env: { ...process.env, GIT_AUTHOR_DATE: when, GIT_COMMITTER_DATE: when, GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@example.com", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@example.com" },
  });
  git("2026-01-01T00:00:00Z", "init", "-q");
  git("2026-01-01T00:00:00Z", "add", ".");
  git("2026-01-01T00:00:00Z", "-c", "commit.gpgsign=false", "commit", "-qm", "one");
  await addFiles(dir, { "pages/my-projects.md": "# New" });
  const before = await loadContent({ dir });
  git("2026-02-01T00:00:00Z", "add", ".");
  git("2026-02-01T00:00:00Z", "-c", "commit.gpgsign=false", "commit", "-qm", "two");
  const after = await loadContent({ dir });

  for (const { pages } of [before, after]) {
    assert.deepEqual(Object.fromEntries(pages.map((p) => [p.title, p.address])), { Old: "my-projects", New: "my-projects-2" });
  }
  assert.equal(after.pages.find((p) => p.title === "Old").modified.toISOString(), "2026-01-01T00:00:00.000Z");
});

test("an empty content folder still builds", async () => {
  const site = await buildSite({ contentDir: await contentFolder({ "site.md": "" }) });
  assert.ok(site.files.has("index.html"));
});

test("the skill's starter pages and example block have no warnings", async () => {
  const dir = await realContent();
  const skill = path.join(ROOT, ".claude/skills/new-pages");
  const templates = await readdir(path.join(skill, "templates"));
  for (const file of templates) {
    await cp(path.join(skill, "templates", file), path.join(dir, "pages", `new-${file}`));
  }
  const guide = await readFile(path.join(skill, "components.md"), "utf8");
  const [, use, template] = /```md\n(::: testimonial[\s\S]*?)```[\s\S]*?```html\n([\s\S]*?)```/.exec(guide);
  await addFiles(dir, {
    "components/testimonial.html": template,
    "pages/kind-words.md": `---\ntitle: Kind words from partners\ndescription: What partners say about working with Dzaki Albiruni.\n---\n\nA page.\n\n${use}`,
  });

  const { messages } = await loadContent({ dir });
  assert.deepEqual(messages, []);
  const site = await buildSite({ contentDir: dir });
  for (const file of templates) assert.ok(site.files.has(`new-${file.replace(".md", "")}/index.html`));
  assert.match((await site.page("kind-words/index.html")).html, /<b>Jane Doe<\/b>, Head of Partnerships/);
});
