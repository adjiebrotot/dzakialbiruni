// Plain-language feedback on the MD files. Nothing here stops the site from
// being published. "npm run check" prints it (see run-check.js).

import { appendFileSync } from "node:fs";

const LONG_TITLE = 60;
const LONG_DESCRIPTION = 160;
const SHORT_DESCRIPTION = 50;

export function checkContent({ site, home, pages }, say) {
  for (const key of ["name", "description", "email"]) {
    if (!site[key]) say("site.md", `Add a "${key}" setting. The site uses it for the main page and for search engines.`);
  }
  checkLength("site.md", "description", site.description ?? "", LONG_DESCRIPTION, say);
  if (home.sections.length === 0) say("home/", "There are no sections, so the main page is empty.");

  const byTitle = new Map();
  for (const page of pages) {
    const { file, title } = page;
    checkLength(file, "title", title, LONG_TITLE, say);
    if (page.hidden) continue;

    if (!page.hasDescription) {
      say(file, page.description
        ? `There is no description, so Google and AI tools see the first paragraph: "${page.description}" Add a "description:" setting at the top to choose your own.`
        : 'This page has no description and no text to make one from. Add a "description:" setting at the top.',
      page.description ? "tip" : "warning");
    } else {
      checkLength(file, "description", page.description, LONG_DESCRIPTION, say);
      if (page.description.length < SHORT_DESCRIPTION) {
        say(file, `The description is short (${page.description.length} characters). One or two full sentences, up to ${LONG_DESCRIPTION} characters, work better.`, "tip");
      }
    }

    const key = title.toLowerCase();
    if (byTitle.has(key)) say(file, `This page has the same title as ${byTitle.get(key)}: "${title}". Give each page its own title so search engines can tell them apart.`);
    else byTitle.set(key, file);
  }

  for (const doc of [...home.sections, ...pages]) checkHeadings(doc, say);
}

function checkLength(file, what, text, max, say) {
  if (text.length > max) {
    say(file, `The ${what} is ${text.length} characters long. Google usually cuts it off after about ${max}, so put the important words first or shorten it.`);
  }
}

function checkHeadings({ file, source }, say) {
  let previous = 1;
  let titles = 0;
  const text = source.replace(/^ {0,3}(`{3,}|~{3,})[\s\S]*?^ {0,3}\1/gm, "");
  for (const [, marks, words] of text.matchAll(/^ {0,3}(#{1,6})[ \t]+(.+)$/gm)) {
    const level = marks.length;
    if (level === 1 && ++titles === 2) {
      say(file, `"${words.trim()}" is a second main title. Use one "#" title per page, and "##" for the parts below it.`);
    }
    if (level > previous + 1) {
      say(file, `The heading "${words.trim()}" uses ${marks} but comes right after a ${"#".repeat(previous)} level. Use ${"#".repeat(previous + 1)} so no level is skipped.`);
    }
    previous = level;
  }
}

/** Prints messages in the terminal, or as notes on the GitHub build. */
export function report(messages) {
  const onGitHub = Boolean(process.env.GITHUB_ACTIONS);
  for (const { file, message, level } of messages) {
    if (onGitHub) {
      const escape = (text) => text.replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A");
      console.log(`::${level === "tip" ? "notice" : "warning"} file=${escape(file).replace(/,/g, "%2C").replace(/:/g, "%3A")}::${escape(message)}`);
    } else {
      console.log(`${level === "tip" ? "Tip    " : "Warning"}  ${file}\n         ${message}`);
    }
  }
  if (onGitHub && process.env.GITHUB_STEP_SUMMARY) {
    const lines = messages.map(({ file, message, level }) => `- **${level === "tip" ? "Tip" : "Warning"}** · \`${file}\`: ${message}`);
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## Content check\n\n${lines.join("\n") || "Everything looks good."}\n`);
  }
}
