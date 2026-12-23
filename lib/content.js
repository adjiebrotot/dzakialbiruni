// Reads everything under content/ into one object the templates can use.

import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { assignAddresses, slugify, uniqueName } from "./addresses.js";
import { componentName, parseComponent } from "./components.js";
import { checkContent } from "./check-content.js";
import { isYes, parseFrontmatter } from "./frontmatter.js";
import { readGitDates } from "./git-dates.js";
import { listFiles, readImages } from "./images.js";
import { readPeriod, splitItems } from "./items.js";
import { createRenderer } from "./markdown.js";
import { addSeo } from "./seo.js";
import { firstParagraph, htmlToText, shorten } from "./text.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export const PAGE_STYLES = ["text", "cards", "table", "tags", "accordion"];
const HOME_STYLES = [...PAGE_STYLES, "intro", "contact"];
const IS_MD = /\.(md|markdown)$/i;
const DESCRIPTION_LENGTH = 160;

// Names the page template uses itself.
const TEMPLATE_IDS = ["content", "sidebar", "search", "search-input", "search-results"];

export async function loadContent({
  dir = process.env.CONTENT_DIR || path.join(ROOT, "content"),
  siteUrl = process.env.SITE_URL,
} = {}) {
  const messages = [];
  const say = (file, message, level = "warning") => {
    const entry = { file: `content/${file}`, message, level };
    if (!messages.some((m) => m.file === entry.file && m.message === message)) messages.push(entry);
  };

  const files = await listFiles(dir);
  const dates = readGitDates(dir);
  const images = await readImages(dir, say);
  const read = (file) => readFile(path.join(dir, file), "utf8");

  const components = new Map();
  for (const file of files.filter((f) => /^components\/[^/]+\.html?$/i.test(f))) {
    components.set(componentName(path.basename(file)), parseComponent(await read(file)));
  }

  // Which files are pages, and where they live.
  const pageFiles = files.filter((f) => f.startsWith("pages/") && IS_MD.test(f));
  for (const file of files) {
    if (/^(pages|home)\//.test(file) && /\.(docx?|pdf|txt|rtf|odt|html?|pages)$/i.test(file)) {
      say(file, "This isn't an MD file, so it isn't shown on the site. Pages need a name that ends in .md.");
    } else if (IS_MD.test(file) && file !== "site.md" && !/^(pages|home)\//.test(file)) {
      say(file, "This file is outside content/pages, so it isn't shown. Move it into content/pages to publish it.");
    }
  }
  const { addresses, warnings } = assignAddresses(
    pageFiles.map((file) => ({ file: file.slice("pages/".length), added: dates.added(file) })),
  );
  for (const { file, message } of warnings) say(`pages/${file}`, message);

  const context = { say, images, components, addresses, dates };

  const site = await readSite(existsSync(path.join(dir, "site.md")) ? await read("site.md") : "", context, siteUrl);
  const home = await readHome(files.filter((f) => /^home\/[^/]+$/.test(f) && IS_MD.test(f)), read, context);

  const pages = [];
  for (const file of pageFiles) pages.push(readPage(file, await read(file), context));
  pages.sort((a, b) => a.order - b.order || a.menu.localeCompare(b.menu));

  const model = {
    site,
    home,
    pages,
    listed: pages.filter((page) => !page.hidden),
    images,
    messages,
    year: new Date().getFullYear(),
  };
  addSeo(model);
  checkContent(model, say);
  return model;
}

async function readSite(raw, context, siteUrl) {
  const { data, body, warnings } = parseFrontmatter(raw);
  for (const warning of warnings) context.say("site.md", warning);

  const links = [...body.matchAll(/^\s*[-*]\s*\[([^\]]+)\]\(<?([^)>]+)>?\)/gm)].map(([, text, url]) => ({ text, url }));
  const url = (siteUrl || data.address || "https://example.com").replace(/\/+$/, "");
  const photo = data.photo ? context.images.find(data.photo) : null;
  const shareImage = data.share_image ? context.images.find(data.share_image) : null;
  if (data.photo && !photo) context.say("site.md", missingImage(data.photo));
  if (data.share_image && !shareImage) context.say("site.md", missingImage(data.share_image));

  return {
    ...data,
    name: data.name || "My website",
    shortName: data.short_name || data.name || "My website",
    language: data.language || "en",
    links,
    maker: readMaker(data),
    photo,
    shareImage,
    url: /^http:\/\/(?!localhost|127\.)/.test(url) ? url.replace("http:", "https:") : url,
    modified: context.dates.changed("site.md"),
  };
}

/** Who made the website, for the credit at the bottom of every page. */
function readMaker({ made_by: label, made_by_name: name, made_by_link: link, made_by_friend: friend }) {
  if (!label && !name) return null;
  return {
    label: label || name,
    name: name || label,
    url: /^https?:\/\//.test(link ?? "") ? link.replace(/\/+$/, "") : null,
    friend: isYes(friend),
  };
}

/** Everything both home sections and pages have in common. */
function readDocument(file, raw, context, { ids, headingShift, used, styles }) {
  const { data, body, warnings } = parseFrontmatter(raw);
  const say = (message, level) => context.say(file, message, level);
  for (const warning of warnings) say(warning);

  let style = String(data.style || "text").toLowerCase().trim();
  if (!styles.includes(style)) {
    say(`There is no style called "${data.style}", so this shows as normal text. Styles you can use: ${styles.join(", ")}.`);
    style = "text";
  }

  const renderer = createRenderer({
    ids,
    headingShift,
    used,
    components: context.components,
    warn: say,
    resolveImage: (src) => findImage(src, context, say),
    resolveLink: (href) => findLink(href, context, say),
  });

  // The first "# heading" is the title when none is set.
  let text = renderer.prepare(body);
  let title = data.title;
  const heading = /^ {0,3}#[ \t]+(.+?)[ \t]*#*[ \t]*$/m.exec(text);
  if (heading && (!title || same(title, heading[1]))) {
    title ||= heading[1];
    text = text.slice(0, heading.index) + text.slice(heading.index + heading[0].length);
  }

  return { data, style, title, text, renderer, say, body };
}

async function readHome(files, read, context) {
  const ids = new Set(TEMPLATE_IDS);
  const used = new Set();
  const loaded = [];

  for (const file of files) loaded.push({ file, raw: await read(file) });
  loaded.sort((a, b) => sectionNumber(a.file) - sectionNumber(b.file) || (a.file < b.file ? -1 : 1));

  // Section names are settled first, so "#work" is always the Work section.
  const visible = loaded.filter(({ raw }) => !isYes(parseFrontmatter(raw).data.hidden));
  for (const section of visible) {
    const name = path.basename(section.file).replace(IS_MD, "").replace(/^\d+[\s._-]*/, "");
    section.name = slugify(name) || "section";
    section.slug = uniqueName(section.name, ids);
    section.fallbackTitle = titleFromName(name);
  }

  const sections = visible.map(({ file, raw, name, slug, fallbackTitle }, index) => {
    const doc = readDocument(file, raw, context, { ids, headingShift: 1, used, styles: HOME_STYLES });
    const titleHtml = doc.renderer.inline(doc.title || fallbackTitle);
    const section = {
      file, name, slug, titleHtml,
      title: htmlToText(titleHtml),
      menu: doc.data.menu || htmlToText(titleHtml),
      number: String(index + 1).padStart(2, "0"),
      style: doc.style,
      source: doc.body,
      modified: context.dates.changed(file),
      ...renderBody(doc, ids),
    };
    if (doc.style === "intro") {
      section.tagline = doc.data.tagline ? doc.renderer.inline(doc.data.tagline) : "";
      Object.assign(section, readFacts(doc));
    }
    return section;
  });

  return { sections, intro: sections.find((s) => s.style === "intro"), modified: newest(sections), ...assets(used, context) };
}

function readPage(file, raw, context) {
  const ids = new Set(TEMPLATE_IDS);
  const used = new Set();
  const doc = readDocument(file, raw, context, { ids, headingShift: 0, used, styles: PAGE_STYLES });
  const address = context.addresses.get(file.slice("pages/".length));

  const fallback = titleFromName(path.basename(file).replace(IS_MD, ""));
  const titleHtml = doc.renderer.inline(doc.title || fallback);
  const title = htmlToText(titleHtml);
  if (!doc.title) doc.say(`This page has no title, so I used the file name: "${title}". Add a line like "# My title" at the top.`, "tip");

  const rendered = renderBody(doc, ids);
  const order = Number.parseFloat(doc.data.order);
  const date = doc.data.date ? new Date(doc.data.date) : null;
  if (date && Number.isNaN(date.getTime())) {
    doc.say(`I can't read the date "${doc.data.date}". Write it like 2026-12-31.`);
  }

  const itemText = rendered.items.map((item) => `${item.title}. ${firstParagraph(item.html)}`).join(" ");
  const automatic = firstParagraph(rendered.introHtml) || itemText || htmlToText(rendered.introHtml);

  return {
    file, address, title, titleHtml,
    url: `/${address}/`,
    markdownUrl: isYes(doc.data.hidden) ? null : `/${address}.md`,
    menu: doc.data.menu || title,
    style: doc.style,
    description: doc.data.description || shorten(automatic, DESCRIPTION_LENGTH),
    hasDescription: Boolean(doc.data.description),
    image: doc.data.image ? findImage(doc.data.image, context, doc.say) : null,
    date: date && !Number.isNaN(date.getTime()) ? date : null,
    modified: context.dates.changed(file),
    order: Number.isNaN(order) ? 1000 : order,
    hidden: isYes(doc.data.hidden),
    source: doc.body,
    ...rendered,
    ...assets(used, context),
  };
}

function renderBody(doc, ids) {
  if (["text", "contact", "intro"].includes(doc.style)) {
    return { introHtml: doc.style === "intro" ? "" : doc.renderer.render(doc.text), items: [] };
  }

  const { intro, items } = splitItems(doc.text);
  if (items.length === 0) {
    doc.say(`The style "${doc.style}" turns each "## heading" into an item, but this file has no "##" headings yet.`);
  }
  const types = [...new Set(items.map((item) => item.type).filter(Boolean))];
  return {
    introHtml: doc.renderer.render(intro),
    hasLongItems: items.some((item) => item.body.length > 240),
    types: types.map((name) => ({ name, count: items.filter((item) => item.type === name).length })),
    items: items.map((item) => {
      const titleHtml = doc.renderer.inline(item.title);
      const title = htmlToText(titleHtml);
      const period = readPeriod(item.when);
      return {
        ...item,
        title,
        titleHtml,
        id: uniqueName(slugify(title) || "item", ids),
        at: item.at ? htmlToText(doc.renderer.inline(item.at)) : "",
        where: item.where ? htmlToText(doc.renderer.inline(item.where)) : "",
        html: item.body ? doc.renderer.render(doc.style === "tags" ? withoutLists(item.body) : item.body) : "",
        link: item.link ? readItemLink(item.link, doc) : null,
        image: item.image ? doc.renderer.inline(`![${title.replace(/[[\]]/g, "")}](<${item.image}>)`) : null,
        period,
        sort: period.start ?? "",
        coverHtml: doc.renderer.inline(item.cover || item.title),
        chips: doc.style === "tags" ? listLines(item.body).map((line) => doc.renderer.inline(line)) : [],
      };
    }),
  };
}

function readItemLink(value, doc) {
  const written = /\]\(<?([^)>]+)>?\)/.exec(value);
  const href = /href="([^"]*)"/.exec(doc.renderer.inline(`[link](<${written ? written[1] : value}>)`));
  return href ? href[1].replace(/&amp;/g, "&") : null;
}

/** In the intro, "- **Label:** text" lines become the facts list. */
function readFacts(doc) {
  const facts = [];
  const rest = [];
  for (const line of doc.text.split("\n")) {
    const fact = /^\s{0,3}[-*]\s+\*\*(.+?):?\*\*:?\s*(.*)$/.exec(line);
    if (fact) facts.push({ label: fact[1], lines: [fact[2]] });
    else if (facts.length && /^\s{2,}\S/.test(line) && rest.length === 0) facts[facts.length - 1].lines.push(line.trim());
    else if (line.trim()) rest.push(line);
    else if (rest.length) rest.push("");
  }
  return {
    facts: facts.map(({ label, lines: [main, ...notes] }) => ({
      label,
      html: doc.renderer.inline(main),
      note: notes.length ? doc.renderer.inline(notes.join(" ")) : "",
    })),
    introHtml: doc.renderer.render(rest.join("\n")),
  };
}

function assets(used, context) {
  const parts = [...used].map((name) => context.components.get(name));
  return {
    css: parts.map((part) => part.css).filter(Boolean).join("\n"),
    js: parts.map((part) => part.js).filter(Boolean).map((code) => `{\n${code}\n}`).join("\n"),
  };
}

function findImage(src, context, say) {
  if (/^(https?:)?\/\/|^data:/i.test(src)) return { url: src };
  const found = context.images.find(src);
  if (found) return found;
  say(missingImage(src));
  return { url: `/images/${encodeURIComponent(src.split("/").pop())}` };
}

function missingImage(src) {
  let name = src.split("/").pop();
  try {
    name = decodeURIComponent(name);
  } catch { /* keep it as written */ }
  return `I can't find the image "${name}". Upload it to content/images, and check that the name is spelled the same.`;
}

function findLink(href, context, say) {
  if (/^(#|[a-z][a-z0-9+.-]*:|\/\/)/i.test(href)) return href;

  let target = href;
  try {
    target = decodeURIComponent(href);
  } catch { /* keep it as written */ }
  const [, where, hash = ""] = /^([^#]*)(#.*)?$/.exec(target);
  const clean = where.replace(/^(?:\.{0,2}\/)*(?:content\/)?(?:pages\/)?/, "").replace(/\/$/, "");
  if (clean === "") return `/${hash}`;

  if (IS_MD.test(clean)) {
    const wanted = slugify(clean.replace(IS_MD, ""));
    const match = context.addresses.get(clean)
      ?? [...context.addresses].find(([file]) => slugify(file.replace(IS_MD, "")) === wanted)?.[1];
    if (match) return `/${match}/${hash}`;
    // A visitor can also open the plain MD copy of a page.
    if ([...context.addresses.values()].includes(clean.replace(IS_MD, ""))) return `/${clean}`;
  } else {
    if ([...context.addresses.values()].includes(clean.toLowerCase())) return `/${clean.toLowerCase()}/${hash}`;
    const file = /\.[a-z0-9]{2,5}$/i.test(clean) && context.images.find(clean);
    if (file) return file.url;
  }
  say(`The link to "${target}" doesn't match any page. Check the spelling, or upload that page.`);
  return href;
}

const LIST_LINE = /^\s{0,3}[-*+]\s+(.*\S)/gm;
const withoutLists = (text) => text.replace(LIST_LINE, "").trim();

function listLines(text) {
  return [...String(text).matchAll(LIST_LINE)].map(([, line]) => line);
}

function titleFromName(name) {
  const words = name.replace(/[-_]+/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

const same = (a, b) => slugify(a) === slugify(b);
const sectionNumber = (file) => Number(/^home\/(\d+)/.exec(file)?.[1] ?? Infinity);
const newest = (list) => new Date(Math.max(0, ...list.map((entry) => entry.modified.getTime())));
