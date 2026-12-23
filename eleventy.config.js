import { HtmlBasePlugin } from "@11ty/eleventy";
import { report } from "./lib/check-content.js";
import { loadContent } from "./lib/content.js";
import { publishIcons, publishImages } from "./lib/images.js";

const FONTS = {
  "node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2": "sans.woff2",
  "node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-ext-wght-normal.woff2": "sans-ext.woff2",
  "node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2": "serif-italic.woff2",
  "node_modules/@fontsource/dm-mono/files/dm-mono-latin-400-normal.woff2": "mono.woff2",
};

export default function (config) {
  let model;

  // Everything the templates show comes from content/, through this object.
  config.addGlobalData("model", async () => {
    model = await loadContent();
    report(model.messages);
    return model;
  });

  // Lets the same build work at example.github.io/repo/ and at a real domain.
  config.addPlugin(HtmlBasePlugin);

  config.addPassthroughCopy({
    "src/site.js": "assets/site.js",
    "src/icons": "assets",
    ...Object.fromEntries(Object.entries(FONTS).map(([from, to]) => [from, `assets/fonts/${to}`])),
  });

  config.on("eleventy.after", async ({ directories }) => {
    await publishImages(model.images, directories.output);
    await publishIcons(model.images, model.site.photo?.name, directories.output);
  });

  const longDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  config.addFilter("longDate", (date) => longDate.format(date));
  config.addFilter("isoDate", (date) => date.toISOString().slice(0, 10));

  config.addWatchTarget("./content/");
  config.addWatchTarget("./src/styles/");
  config.setServerOptions({ port: 8080 });

  return {
    dir: { input: "src", includes: "templates", output: "_site" },
    pathPrefix: process.env.PATH_PREFIX || "/",
    templateFormats: ["njk", "11ty.js"],
  };
}
