// Plain versions of the site for search, crawlers and AI tools.

import { htmlToText } from "./text.js";

/** A clean MD copy of a page, with full addresses instead of file names. */
export function pageMarkdown(model, page) {
  const { site } = model;
  return [
    `# ${page.title}`,
    "",
    `> ${page.description}`,
    "",
    `By ${site.name}. Updated ${day(page.modified)}. Source: ${site.url}${page.url}`,
    "",
    cleanSource(model, page.source, page.title),
    "",
  ].join("\n");
}

export function homeMarkdown(model) {
  const { site, home } = model;
  const parts = [`# ${site.name}`, "", `> ${home.seo.description}`, "", `Updated ${day(home.modified)}. Source: ${site.url}/`];
  for (const section of home.sections) {
    const source = cleanSource(model, section.source, section.title).replace(/^(#{2,5}) /gm, "#$1 ");
    parts.push("", `## ${section.title}`, "");
    if (section.tagline) parts.push(htmlToText(section.tagline), "");
    parts.push(source);
    if (section.style === "contact") parts.push("", contactLines(site));
  }
  if (site.maker) parts.push("", "---", "", makerLine(site));
  return `${parts.join("\n")}\n`;
}

/** https://llmstxt.org */
export function llmsTxt(model) {
  const { site, home, listed } = model;
  const link = (title, url, text) => `- [${title}](${site.url}${url})${text ? `: ${text}` : ""}`;
  return `# ${site.name}

> ${home.seo.description}

${[site.job_title, site.location, site.status].filter(Boolean).join(". ")}.

## Pages

${[
    link("Main page", home.markdownUrl, home.sections.map((section) => section.menu).join(", ")),
    ...listed.map((page) => link(page.title, page.markdownUrl, page.description)),
  ].join("\n")}

## Contact

${contactLines(site)}
${site.maker ? `\n## About this website\n\n${makerLine(site)}\n` : ""}`;
}

export function searchIndex({ home, pages }) {
  const entries = [];
  const add = (title, place, url, ...html) =>
    entries.push({ title, place, url, text: html.filter(Boolean).map(htmlToText).join(" ").trim() });

  for (const section of home.sections) {
    const facts = (section.facts ?? []).map((fact) => `${fact.label}: ${fact.html} ${fact.note}`).join(" ");
    add(section.title, "Main page", `#${section.slug}`, section.tagline, facts, section.introHtml);
    for (const item of section.items) add(item.title, section.menu, `#${item.id}`, ...itemText(item));
  }
  for (const page of pages.filter((p) => !p.hidden)) {
    add(page.title, "Page", `${page.address}/`, page.introHtml, page.description);
    for (const item of page.items) add(item.title, page.menu, `${page.address}/#${item.id}`, ...itemText(item));
  }
  return entries;
}

const itemText = (item) => [item.at, item.where, item.when, item.type, item.tags.join(" "), item.chips.join(" · "), item.html];

function cleanSource({ site, images, pages }, source, title) {
  return source
    .replace(/<(style|script)\b[\s\S]*?<\/\1>/gi, "")
    .replace(/^ {0,3}:{3,}.*$/gm, "")
    .replace(/^ {0,3}#[ \t]+(.+?)[ \t]*$/m, (line, text) => (text === title ? "" : line))
    .replace(/\]\(<?([^)>\s]+(?: [^)>"]+)?)>?\)/g, (all, target) => {
      if (/^[a-z][a-z0-9+.-]*:/i.test(target)) return all;
      if (target.startsWith("#")) return `](${site.url}/${target})`;
      const page = pages.find((p) => p.file === `pages/${target.split("#")[0].replace(/^(?:\.{0,2}\/)*(?:pages\/)?/, "")}`);
      if (page) return `](${site.url}${page.url})`;
      const image = images.find(target);
      if (image) return `](${site.url}${image.url})`;
      return target.startsWith("/") ? `](${site.url}${target})` : all;
    })
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function contactLines(site) {
  return [
    ...(site.email ? [`- Email: ${site.email}`] : []),
    ...site.links.map((link) => `- ${link.text}: ${link.url}`),
  ].join("\n");
}

function makerLine({ maker, shortName }) {
  const label = maker.label === maker.name ? "" : ` (${maker.label})`;
  const friend = maker.friend ? `, a friend of ${shortName}` : "";
  return `Website made by ${maker.name}${label}${friend}${maker.url ? `: ${maker.url}` : "."}`;
}

const day = (date) => date.toISOString().slice(0, 10);
