// npm run check              lists warnings, tips and page addresses
// npm run check -- --strict  also fails if there is anything to fix

import { report } from "./check-content.js";
import { loadContent } from "./content.js";

const { messages, pages } = await loadContent();

report(messages);
console.log(messages.length === 0 ? "Everything looks good." : `\n${messages.length} thing(s) to look at.`);
console.log("\nPages:\n  /");
for (const page of pages) {
  console.log(`  /${page.address}${page.hidden ? "  (hidden)" : ""}  <-  content/${page.file}`);
}

if (process.argv.includes("--strict") && messages.length > 0) process.exitCode = 1;
