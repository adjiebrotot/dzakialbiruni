// "::: name" blocks. Ready-made ones are defined here; every HTML file in
// content/components/ adds another.

import { escapeHtml, slugify } from "./text.js";

const OPEN = /^ {0,3}:{3,}[ \t]*([A-Za-z][\w-]*)[ \t]*(.*)$/;
const CLOSE = /^ {0,3}:{3,}[ \t]*$/;
const CODE_FENCE = /^ {0,3}(`{3,}|~{3,})/;

/**
 * Lifts the outermost ::: blocks out of the text and leaves a marker behind,
 * so nothing inside a block is mistaken for page structure.
 */
export function extractBlocks(text, store = [], warn = () => {}) {
  const out = [];
  let block = null;
  let depth = 0;
  let fence = null;

  for (const line of text.split("\n")) {
    const target = block ? block.lines : out;

    const code = CODE_FENCE.exec(line);
    if (code && !fence) fence = code[1];
    else if (code && fence && code[1][0] === fence[0] && code[1].length >= fence.length) fence = null;
    if (fence || code) {
      target.push(line);
      continue;
    }

    const open = OPEN.exec(line);
    if (open) {
      if (depth++ === 0) {
        block = { name: open[1].toLowerCase(), lines: open[2] ? [open[2]] : [] };
      } else {
        block.lines.push(line);
      }
    } else if (CLOSE.test(line)) {
      if (depth === 0) continue;
      if (--depth === 0) {
        finish(block);
        block = null;
      } else {
        block.lines.push(line);
      }
    } else {
      target.push(line);
    }
  }

  if (block) {
    warn(`The "::: ${block.name}" block is never closed. Add a line with just ::: where it should end.`);
    finish(block);
  }

  function finish({ name, lines }) {
    store.push({ name, content: lines.join("\n") });
    out.push("", blockMarker(store.length - 1), "");
  }

  return { text: out.join("\n"), blocks: store };
}

export const blockMarker = (index) => `<!--block:${index}-->`;
export const BLOCK_MARKER = /<!--block:(\d+)-->/g;

/** Reads a component file into its HTML template, CSS and JS. */
export function parseComponent(source) {
  const css = [];
  const js = [];
  const template = source
    .replace(/^\uFEFF/, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (_, code) => (css.push(code.trim()), ""))
    .replace(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi, (_, code) => (js.push(code.trim()), ""))
    .trim();

  const fields = new Set();
  for (const [, name] of template.matchAll(/{{\s*(?:#if\s+)?([a-z][\w-]*)\s*}}/gi)) {
    fields.add(name.toLowerCase());
  }
  for (const builtIn of ["content", "id", "item", "else"]) fields.delete(builtIn);

  return { template, css: css.join("\n"), js: js.join("\n"), fields: [...fields] };
}

/** Splits leading "name: value" lines off a block, for the names it knows. */
export function readFields(content, known) {
  const fields = {};
  const lines = content.split("\n");
  let at = 0;
  for (; at < lines.length; at++) {
    if (lines[at].trim() === "") continue;
    const match = /^\s*([A-Za-z][\w -]*?)\s*:\s*(.*)$/.exec(lines[at]);
    const key = match && match[1].toLowerCase().replace(/ /g, "-");
    if (!match || !known.includes(key)) break;
    fields[key] = match[2].trim();
  }
  return { fields, content: lines.slice(at).join("\n") };
}

/**
 * Renders one block.
 * tools: { markdown(text), inline(text), image(name), nextId(name), use(name), warn(message) }
 */
export function renderBlock({ name, content }, components, tools) {
  const custom = components.get(name);
  if (custom) return renderCustom(name, custom, content, tools);
  if (BUILT_IN[name]) return BUILT_IN[name](content, tools);

  const available = [...Object.keys(BUILT_IN), ...components.keys()].join(", ");
  tools.warn(`There is no block called "${name}", so its text is shown as normal text. Blocks you can use: ${available}.`);
  return tools.markdown(content);
}

function renderCustom(name, component, raw, tools) {
  const { fields, content } = readFields(raw, component.fields);
  tools.use(name);

  const values = { id: tools.nextId(name) };
  for (const [key, value] of Object.entries(fields)) {
    const image = /^[^:]+\.(jpe?g|png|gif|webp|avif|svg)$/i.test(value) ? tools.image(value) : null;
    values[key] = image ? image.url : value;
  }

  const html = component.template
    .replace(/{{\s*#each items\s*}}([\s\S]*?){{\s*\/each\s*}}/gi, (_, part) =>
      listItems(content).map((item) => part.replace(/{{\s*item\s*}}/gi, () => tools.inline(item))).join(""))
    .replace(/{{\s*#if\s+([\w-]+)\s*}}([\s\S]*?)(?:{{\s*else\s*}}([\s\S]*?))?{{\s*\/if\s*}}/gi,
      (_, key, yes, no = "") => ((key.toLowerCase() === "content" ? content.trim() : values[key.toLowerCase()]) ? yes : no))
    .replace(/{{\s*([\w-]+)\s*}}/g, (_, key) =>
      (key.toLowerCase() === "content" ? tools.markdown(content) : escapeHtml(values[key.toLowerCase()] ?? "")));

  return html;
}

function listItems(content) {
  const items = [];
  for (const line of content.split("\n")) {
    const bullet = /^\s{0,3}[-*+]\s+(.*)$/.exec(line);
    if (bullet) items.push(bullet[1]);
    else if (items.length && line.trim()) items[items.length - 1] += ` ${line.trim()}`;
  }
  return items;
}

export const BUILT_IN = {
  numbers(content, { inline }) {
    const cards = listItems(content).map((item) => {
      const [, big, label] = /^\*\*(.+?)\*\*\s*(.*)$/.exec(item) ?? [null, "", item];
      return `<li class="number"><b>${inline(big)}</b> <span>${inline(label)}</span></li>`;
    });
    return `<ul class="numbers" role="list">${cards.join("")}</ul>`;
  },

  callout(content, { markdown }) {
    return `<aside class="callout">${markdown(content)}</aside>`;
  },

  quote(raw, { markdown, inline }) {
    const { fields, content } = readFields(raw, ["by"]);
    const by = fields.by ? `<figcaption>${inline(fields.by)}</figcaption>` : "";
    return `<figure class="quote"><blockquote>${markdown(content)}</blockquote>${by}</figure>`;
  },

  columns(content, { markdown }) {
    const columns = content.split(/^\s*-{3,}\s*$/m).map((part) => `<div>${markdown(part)}</div>`);
    return `<div class="columns" style="--columns:${columns.length}">${columns.join("")}</div>`;
  },

  video(raw, { image, warn }) {
    const { fields, content } = readFields(raw, ["title"]);
    const link = content.trim().split(/\s+/)[0]?.replace(/^<|>$/g, "") ?? "";
    const title = escapeHtml(fields.title || "Video");
    if (!fields.title) warn(`The video ${link} has no title. Add a line like "title: My talk about fintech" inside the block, for people using screen readers.`, "tip");

    const youtube = /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#\s]*&)?v=|embed\/|live\/|(shorts)\/))([\w-]{6,})/.exec(link);
    const vimeo = /vimeo\.com\/(?:video\/)?(\d+)/.exec(link);
    const frame = (src, tall) =>
      `<div class="video${tall ? " video--tall" : ""}"><iframe src="${src}" title="${title}" loading="lazy" allow="fullscreen; picture-in-picture; encrypted-media" allowfullscreen></iframe></div>`;

    if (youtube) return frame(`https://www.youtube-nocookie.com/embed/${youtube[2]}`, youtube[1]);
    if (vimeo) return frame(`https://player.vimeo.com/video/${vimeo[1]}`);
    if (/\.(mp4|webm|mov)$/i.test(link)) {
      const src = /^https?:/.test(link) ? link : image(link)?.url;
      if (src) return `<div class="video"><video src="${escapeHtml(src)}" controls preload="metadata" title="${title}"></video></div>`;
    }
    warn(`I can't show "${link}" as a video, so it is a normal link. YouTube and Vimeo links and MP4 files work.`);
    return link ? `<p><a href="${escapeHtml(link)}">${title}</a></p>` : "";
  },
};

export const componentName = (file) => slugify(file.replace(/\.html?$/i, ""));
