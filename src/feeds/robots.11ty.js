export const data = { permalink: "/robots.txt" };
export const render = ({ model }) => `# Everyone is welcome: search engines, AI assistants and AI crawlers.
User-agent: *
Allow: /

Sitemap: ${model.site.url}/sitemap.xml
`;
