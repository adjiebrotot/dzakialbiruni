// Builds the real site twice: at a domain, and at a github.io/repo/ address.

import assert from "node:assert/strict";
import { test } from "node:test";
import { buildSite } from "./helpers/build.js";

const ADDRESSES = [
  { prefix: "/", siteUrl: "https://dzakialbiruni.com" },
  { prefix: "/dzakialbiruni/", siteUrl: "https://example.github.io/dzakialbiruni" },
];

for (const { prefix, siteUrl } of ADDRESSES) {
  test(`site at ${siteUrl}`, async (t) => {
    const site = await buildSite({ prefix, siteUrl });
    const pageFiles = [...site.files].filter((file) => file.endsWith(".html"));
    const pages = new Map(await Promise.all(pageFiles.map(async (file) => [file, await site.page(file)])));
    const listed = [...pages].filter(([file]) => file !== "404.html");

    await t.test("content has no warnings", () => assert.doesNotMatch(site.log, /^(Warning|Tip)\b/m));

    await t.test("search and sharing tags", () => {
      const seen = { title: new Set(), description: new Set() };
      for (const [file, page] of listed) {
        const address = `${siteUrl}/${file.replace(/index\.html$/, "")}`;
        assert.equal(page.canonical, address, file);
        assert.equal(page.meta("og:url"), address, file);
        assert.match(page.meta("robots"), /^index, follow/, file);
        assert.ok(page.title.length >= 15 && page.title.length <= 65, `${file}: title is ${page.title.length}`);
        const description = page.meta("description");
        assert.ok(description.length >= 100 && description.length <= 160, `${file}: description is ${description.length}`);
        assert.equal(page.all("h1").length, 1, file);
        for (const key of ["og:title", "og:description", "og:image", "og:type", "twitter:card"]) assert.ok(page.meta(key), `${file}: ${key}`);
        assert.ok(site.files.has(page.meta("og:image").slice(siteUrl.length + 1)), `${file}: share image exists`);
        assert.ok(!seen.title.has(page.title) && !seen.description.has(description), `${file}: unique`);
        seen.title.add(page.title);
        seen.description.add(description);
      }
      assert.equal(pages.get("404.html").meta("robots"), "noindex");
    });

    await t.test("structured data", () => {
      const types = (file) => pages.get(file).jsonLd.map((node) => node["@type"]);
      assert.deepEqual(types("index.html"), ["WebSite", "ProfilePage", "Person"]);
      assert.deepEqual(types("porto/index.html"), ["WebPage", "BreadcrumbList"]);
      const person = pages.get("index.html").jsonLd[2];
      assert.equal(person.name, "Muhamad Dzaki Albiruni");
      for (const key of ["jobTitle", "alumniOf", "award", "knowsAbout", "knowsLanguage", "hasCredential", "sameAs", "worksFor"]) {
        assert.ok(person[key]?.length, key);
      }
    });

    await t.test("credit for who made the website", async () => {
      for (const [file, page] of pages) {
        const footer = page.html.slice(page.html.indexOf("<footer"), page.html.indexOf("</footer>"));
        assert.match(footer, /Website made by <a href="https:\/\/www\.adjiebrotots\.com" rel="friend">adjiebrotot<\/a>/, file);
      }
      const adjie = {
        "@type": "Person",
        "@id": "https://www.adjiebrotots.com/#person",
        name: "Adjie Brotosukmono",
        url: "https://www.adjiebrotots.com/",
      };
      const [website, , person] = pages.get("index.html").jsonLd;
      assert.deepEqual(website.creator, adjie);
      assert.deepEqual(person.knows, adjie);
      assert.ok(!person.sameAs.some((url) => url.includes("adjiebrotots")), "sameAs only lists Dzaki's own profiles");
      for (const file of ["llms.txt", "index.md"]) {
        assert.match(await site.read(file), /made by Adjie Brotosukmono \(adjiebrotot\), a friend of Dzaki Albiruni: https:\/\/www\.adjiebrotots\.com$/m, file);
      }
    });

    await t.test("links, pictures and anchors all exist", () => {
      for (const [file, page] of pages) {
        assert.equal(page.idList.length, page.ids.size, `${file}: ids are unique`);
        for (const node of ["a", "link", "img", "script", "source", "iframe"].flatMap(page.all)) {
          const url = node.attribs.href ?? node.attribs.src;
          if (!url || /^(https?:|mailto:|data:)/.test(url)) continue;
          if (url.startsWith("#")) {
            assert.ok(page.ids.has(url.slice(1)), `${file} → ${url}`);
            continue;
          }
          assert.ok(url.startsWith(prefix), `${file} → ${url} misses ${prefix}`);
          const [target, hash] = decodeURIComponent(url).slice(prefix.length).split("#");
          const found = target === "" || target.endsWith("/") ? `${target}index.html` : target;
          assert.ok(site.files.has(found), `${file} → ${url}`);
          if (hash) assert.ok(pages.get(found).ids.has(hash), `${file} → ${url}`);
        }
        for (const img of page.all("img")) assert.ok("alt" in img.attribs && img.attribs.width && img.attribs.height, `${file}: img`);
      }
    });

    await t.test("heading levels are never skipped", () => {
      for (const [file, page] of pages) {
        const levels = [...page.html.matchAll(/<h([1-6])\b/g)].map(([, level]) => Number(level));
        levels.reduce((previous, level) => {
          assert.ok(level <= previous + 1, `${file}: h${previous} then h${level}`);
          return level;
        }, 0);
      }
    });

    await t.test("files for crawlers and AI tools", async () => {
      const [sitemap, robots, llms, home, porto] = await Promise.all(["sitemap.xml", "robots.txt", "llms.txt", "index.md", "porto.md"].map(site.read));
      const locations = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => url).sort();
      assert.deepEqual(locations, listed.map(([, page]) => page.canonical).sort());
      assert.match(robots, new RegExp(`Sitemap: ${siteUrl}/sitemap.xml`));
      assert.doesNotMatch(robots, /Disallow/);
      for (const [, url] of llms.matchAll(/\]\((.*?)\)/g)) assert.ok(site.files.has(url.slice(siteUrl.length + 1)), url);
      for (const copy of [home, porto]) {
        assert.doesNotMatch(copy, /^:::/m);
        assert.doesNotMatch(copy, /\]\((?!https?:|mailto:)/, "links are full addresses");
      }
      const search = JSON.parse(await site.read("search.json"));
      assert.ok(search.some((entry) => entry.title === "Mall Blitzing"));
    });
  });
}
