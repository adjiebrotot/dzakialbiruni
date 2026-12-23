import assert from "node:assert/strict";
import { test } from "node:test";

import { assignAddresses, slugify } from "../lib/addresses.js";
import { extractBlocks, parseComponent, readFields } from "../lib/components.js";
import { isYes, parseFrontmatter } from "../lib/frontmatter.js";
import { readPeriod, splitItems } from "../lib/items.js";
import { balanceHtml, firstParagraph, htmlToText, shorten } from "../lib/text.js";
import { PAIRS, contrast } from "./helpers/contrast.js";

test("settings: ordinary block", () => {
  const { data, body, warnings } = parseFrontmatter("---\ntitle: Hello\norder: 2\n---\n\nText");
  assert.deepEqual(data, { title: "Hello", order: "2" });
  assert.equal(body.trim(), "Text");
  assert.deepEqual(warnings, []);
});

test("settings: colons, quotes, capitals, comments, Windows line ends", () => {
  const { data, warnings } = parseFrontmatter('\uFEFF---\r\n# a note\r\nTitle: Payments: a story\r\nDescription: “Curly quotes”\r\nlink:https://x.com/a\r\nShort Name: Dz\r\n---\r\nText');
  assert.deepEqual(data, { title: "Payments: a story", description: "Curly quotes", link: "https://x.com/a", short_name: "Dz" });
  assert.deepEqual(warnings, []);
});

test("settings: lists and folded lines", () => {
  const { data } = parseFrontmatter("---\ndescription: >\n  One line\n  and another.\ntags:\n  - A\n  - B\n---\n");
  assert.deepEqual(data, { description: "One line and another.", tags: ["A", "B"] });
});

test("settings: none at all, or no dashes", () => {
  assert.deepEqual(parseFrontmatter("# Title\n\nText").data, {});
  const loose = parseFrontmatter("title: Loose\nstyle: cards\n\n## One");
  assert.deepEqual(loose.data, { title: "Loose", style: "cards" });
  assert.equal(loose.body.trim(), "## One");
  assert.deepEqual(parseFrontmatter("Note: this is a sentence.").data, {});
});

test("settings: missing closing line keeps the text and warns", () => {
  const { data, body, warnings } = parseFrontmatter("---\ntitle: Open\n\nThe text.");
  assert.equal(data.title, "Open");
  assert.equal(body.trim(), "The text.");
  assert.equal(warnings.length, 1);
});

test("settings: a line that can't be read is reported, the rest still works", () => {
  const { data, warnings } = parseFrontmatter("---\ntitle: Fine\nthis is nonsense\n---\nText");
  assert.equal(data.title, "Fine");
  assert.match(warnings[0], /this is nonsense/);
});

test("settings: divider lines at the top are not settings", () => {
  assert.match(parseFrontmatter("---\n\nJust text\n\n---\n\nMore").body, /Just text[\s\S]*More/);
  assert.deepEqual(parseFrontmatter("---\nJust text").warnings, []);
});

test("yes and no", () => {
  for (const yes of ["yes", "True", "ya", " YES "]) assert.ok(isYes(yes));
  for (const no of ["no", "false", "", undefined]) assert.ok(!isYes(no));
});

test("addresses: from file names", () => {
  assert.equal(slugify("Café & Co’s Größe!"), "cafe-and-cos-gro-e");
  const { addresses } = assignAddresses([{ file: "My Projects.md" }, { file: "blog/First Post.MD" }]);
  assert.equal(addresses.get("My Projects.md"), "my-projects");
  assert.equal(addresses.get("blog/First Post.MD"), "blog/first-post");
});

test("addresses: the older of two duplicates keeps the address", () => {
  const older = assignAddresses([{ file: "my-projects.md", added: 200 }, { file: "My Projects.md", added: 100 }]);
  assert.equal(older.addresses.get("My Projects.md"), "my-projects");
  assert.equal(older.addresses.get("my-projects.md"), "my-projects-2");
  assert.match(older.warnings[0].message, /My Projects\.md[\s\S]*my-projects-2/);
});

test("addresses: added together, the matching name wins", () => {
  const { addresses } = assignAddresses([{ file: "My Projects.md", added: 1 }, { file: "my-projects.md", added: 1 }, { file: "MY PROJECTS.md", added: 1 }]);
  assert.equal(addresses.get("my-projects.md"), "my-projects");
  assert.deepEqual([addresses.get("MY PROJECTS.md"), addresses.get("My Projects.md")].sort(), ["my-projects-2", "my-projects-3"]);
});

test("addresses: a real -2 file is never pushed aside", () => {
  const { addresses } = assignAddresses([{ file: "a.md", added: 1 }, { file: "A.md", added: 2 }, { file: "a-2.md", added: 3 }]);
  assert.equal(addresses.get("a-2.md"), "a-2");
  assert.equal(addresses.get("A.md"), "a-3");
});

test("addresses: names the site needs", () => {
  const { addresses, warnings } = assignAddresses([{ file: "index.md" }, { file: "images/x.md" }, { file: "404.md" }, { file: "Index.md" }]);
  assert.deepEqual([...addresses.values()].sort(), ["404-2", "images-2/x", "index-2", "index-3"]);
  assert.equal(warnings.length, 4);
});

test("items: split, fields and code samples", () => {
  const { intro, items } = splitItems("Hi\n\n## One\nWhen: 2024\n**Tags:** a, b\n\nWhen we met: a story.\n\n```\n## not a heading\n```\n## Two ##\nJust text");
  assert.equal(intro, "Hi");
  assert.equal(items.length, 2);
  assert.deepEqual(items[0].tags, ["a", "b"]);
  assert.equal(items[0].when, "2024");
  assert.match(items[0].body, /^When we met: a story\.[\s\S]*## not a heading/);
  assert.equal(items[1].title, "Two");
});

test("periods", () => {
  assert.deepEqual(readPeriod("Jun 2023 – Feb 2025"), { start: "2023-06", end: "2025-02", ongoing: false, range: true });
  assert.deepEqual(readPeriod("Januari 2026 - Present"), { start: "2026-01", end: null, ongoing: true, range: true });
  assert.equal(readPeriod("2016-2020").end, "2020");
  assert.equal(readPeriod("Desember 2020").start, "2020-12");
  assert.equal(readPeriod(undefined).start, null);
});

test("blocks: nested, inside code, and never closed", () => {
  const nested = extractBlocks("a\n::: columns\n::: callout\nhi\n:::\n---\nb\n:::\nc");
  assert.equal(nested.blocks.length, 1);
  assert.match(nested.blocks[0].content, /::: callout\nhi\n:::/);
  assert.equal(extractBlocks("```\n::: callout\n:::\n```").blocks.length, 0);

  const warnings = [];
  const open = extractBlocks("::: callout\nstill here", [], (message) => warnings.push(message));
  assert.equal(open.blocks[0].content, "still here");
  assert.equal(warnings.length, 1);
});

test("blocks: only known names count as settings", () => {
  const { fields, content } = readFields("name: Jane\nQuick version: hello", ["name"]);
  assert.deepEqual(fields, { name: "Jane" });
  assert.equal(content, "Quick version: hello");
});

test("components: template, style and script are separated", () => {
  const component = parseComponent("<!-- note --><b>{{ name }}</b>{{#if role}}{{ role }}{{/if}}{{ content }}<style>b{}</style><script>go()</script>");
  assert.deepEqual(component.fields, ["name", "role"]);
  assert.equal(component.css, "b{}");
  assert.equal(component.js, "go()");
  assert.doesNotMatch(component.template, /style|script|note/);
});

test("text helpers", () => {
  assert.equal(htmlToText("<h2>A</h2><p>b<b>c</b></p><script>x</script>"), "A bc");
  assert.equal(firstParagraph("<p><img src=x></p><p>Real &amp; text</p>"), "Real & text");
  assert.equal(shorten("One sentence here. Another one that is long.", 25), "One sentence here.");
  assert.ok(shorten("word ".repeat(60), 160).length <= 160);
});

test("HTML that doesn't pair up is repaired and reported", () => {
  assert.deepEqual(balanceHtml('<div class="a > b"><p>x<br></div>').problems, []);
  const open = balanceHtml("<div><b>x</div>");
  assert.deepEqual(open.problems, [{ tag: "b", missing: "end" }]);
  assert.equal(open.html, "<div><b>x</b></div>");
  assert.equal(balanceHtml("x</section>").html, "x");
});

test("colours: every text and background pair is readable", () => {
  for (const [text, background] of PAIRS) {
    assert.ok(contrast(text, background) >= 4.5, `${text} on ${background} is ${contrast(text, background).toFixed(2)}:1`);
  }
});
