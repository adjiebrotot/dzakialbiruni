import MarkdownIt from "markdown-it";
import { BLOCK_MARKER, extractBlocks, renderBlock } from "./components.js";
import { balanceHtml, escapeHtml, htmlToText, slugify } from "./text.js";
import { uniqueName } from "./addresses.js";

const FILE_WITH_SPACES = /(\]\()([^()<>\n"]*[ ][^()<>\n"]*\.[A-Za-z0-9]{2,5})(\))/g;

const md = new MarkdownIt({ html: true, linkify: true, typographer: false });
md.linkify.set({ fuzzyLink: false });
// Indented text would otherwise turn into a code sample, which surprises
// people and breaks HTML that has blank lines in it.
md.disable("code");

md.renderer.rules.image = (tokens, idx, options, env, self) => {
  const token = tokens[idx];
  const alt = self.renderInlineAsText(token.children, options, env).trim();
  const src = token.attrGet("src");
  const title = token.attrGet("title");
  const found = env.page.resolveImage(src);
  if (!alt) {
    env.page.warn(`The image ${decodeSafely(src)} has no description. Write one between the square brackets, like ![Dzaki speaking at an event](${decodeSafely(src)}).`);
  }
  const size = found.width ? ` width="${found.width}" height="${found.height}"` : "";
  return `<img src="${escapeHtml(found.url)}" alt="${escapeHtml(alt)}"${title ? ` title="${escapeHtml(title)}"` : ""}${size} loading="lazy" decoding="async">`;
};

md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
  tokens[idx].attrSet("href", env.page.resolveLink(tokens[idx].attrGet("href")));
  return self.renderToken(tokens, idx, options);
};

md.renderer.rules.code_inline = (tokens, idx) =>
  `<code class="chip">${escapeHtml(tokens[idx].content)}</code>`;

md.renderer.rules.table_open = () => '<div class="table-scroll" tabindex="0" role="region" aria-label="Table"><table>';
md.renderer.rules.table_close = () => "</table></div>";

md.renderer.rules.heading_open = (tokens, idx, options, env) => {
  const tag = headingTag(tokens[idx], env);
  const text = htmlToText(md.renderer.renderInline(tokens[idx + 1].children, options, { page: QUIET }));
  return `<${tag} id="${uniqueName(slugify(text) || "section", env.page.ids)}">`;
};
md.renderer.rules.heading_close = (tokens, idx, options, env) => `</${headingTag(tokens[idx], env)}>\n`;

const QUIET = { resolveImage: (url) => ({ url }), resolveLink: (href) => href, warn() {}, ids: new Set() };

function headingTag(token, env) {
  // "##" is a level-2 heading on a page, and level 3 inside a home section.
  const level = Math.max(2, Number(token.tag.slice(1))) + env.page.headingShift;
  return `h${Math.min(6, level)}`;
}

function decodeSafely(url) {
  try {
    return decodeURI(url);
  } catch {
    return url;
  }
}

/**
 * Renderer for one page.
 * page: { ids, headingShift, resolveImage, resolveLink, warn, components, used }
 */
export function createRenderer(page) {
  const env = { page };
  const blocks = [];

  const tools = {
    markdown: (text) => render(prepare(text)),
    inline: (text) => md.renderInline(tidy(text), env),
    image: (name) => page.resolveImage(name),
    nextId: (name) => uniqueName(`${name}-block`, page.ids),
    use: (name) => page.used.add(name),
    warn: page.warn,
  };

  /** Takes ::: blocks out of the text. Call once before splitting it up. */
  function prepare(text) {
    return extractBlocks(text, blocks, page.warn).text;
  }

  function render(text) {
    const html = fixImagePaths(md.render(tidy(text), env));
    const { html: balanced, problems } = balanceHtml(html);
    for (const { tag, missing } of problems) {
      page.warn(missing === "end"
        ? `The HTML has a <${tag}> that is never closed. Add </${tag}> where it should end.`
        : `The HTML has a </${tag}> without a matching <${tag}> before it.`);
    }
    return balanced.replace(BLOCK_MARKER, (_, index) => renderBlock(blocks[index], page.components, tools));
  }

  // Images written as plain HTML get the same treatment as MD images.
  function fixImagePaths(html) {
    return html.replace(/(<(?:img|source|video)\b[^>]*?\bsrc=["'])((?:\.{0,2}\/)*(?:content\/)?images\/[^"']+)(["'])/gi,
      (all, before, src, after) => (src.startsWith("/images/") ? all : `${before}${page.resolveImage(src).url}${after}`));
  }

  return { prepare, render, inline: tools.inline };
}

function tidy(text) {
  return text.replace(FILE_WITH_SPACES, "$1<$2>$3");
}
