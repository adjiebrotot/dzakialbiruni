import { DomUtils, parseDocument } from "htmlparser2";

export { slugify } from "./addresses.js";

export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Readable text of some HTML, with scripts and styles left out. */
export function htmlToText(html) {
  return collect(parseDocument(html)).replace(/\s+/g, " ").trim();
}

const SKIPPED = new Set(["script", "style", "svg", "noscript", "iframe", "template"]);
const INLINE = new Set(["a", "b", "strong", "i", "em", "code", "span", "small", "sup", "sub", "u", "s", "mark", "abbr", "time"]);

function collect(node) {
  if (node.type === "text") return node.data;
  if (SKIPPED.has(node.name)) return " ";
  const inside = (node.children ?? []).map(collect).join("");
  return !node.name || INLINE.has(node.name) ? inside : ` ${inside} `;
}

/** Text of the first real paragraph, for descriptions. */
export function firstParagraph(html) {
  const paragraphs = DomUtils.getElementsByTagName("p", parseDocument(html), true);
  return paragraphs.map((p) => collect(p).replace(/\s+/g, " ").trim()).find((text) => text.length > 1) ?? "";
}

/** Shortens text at a sentence end if one fits, otherwise at a word. */
export function shorten(text, max) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const sentence = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  if (sentence > max * 0.5) return cut.slice(0, sentence + 1);
  return `${cut.slice(0, max - 1).replace(/\s+\S*$/, "").replace(/[\s,;:–-]+$/, "")}…`;
}

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const OPTIONAL_END = new Set(["p", "li", "dt", "dd", "option", "tr", "td", "th", "thead", "tbody", "tfoot"]);

/**
 * Finds HTML tags that don't pair up, and returns HTML where they do, so a
 * slip in one MD file can't break the page around it.
 */
export function balanceHtml(html) {
  const bare = html.replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/gi, "");
  const counts = new Map();
  for (const [, slash, name, rest] of bare.matchAll(/<(\/?)([a-z][a-z0-9-]*)\b((?:"[^"]*"|'[^']*'|[^>"'])*)>/gi)) {
    const tag = name.toLowerCase();
    if (VOID.has(tag) || OPTIONAL_END.has(tag) || (!slash && /\/\s*$/.test(rest))) continue;
    counts.set(tag, (counts.get(tag) ?? 0) + (slash ? -1 : 1));
  }
  const problems = [...counts].filter(([, n]) => n !== 0).map(([tag, n]) => ({ tag, missing: n > 0 ? "end" : "start" }));
  if (problems.length === 0) return { html, problems };
  return {
    html: DomUtils.getOuterHTML(parseDocument(html), { encodeEntities: "utf8", selfClosingTags: false }),
    problems,
  };
}
