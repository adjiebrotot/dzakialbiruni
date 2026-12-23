export const data = { permalink: "/sitemap.xml" };
export const render = ({ model }) => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[model.home, ...model.listed].map((doc) => `  <url>
    <loc>${doc.seo.canonical}</loc>
    <lastmod>${doc.modified.toISOString().slice(0, 10)}</lastmod>
  </url>`).join("\n")}
</urlset>
`;
