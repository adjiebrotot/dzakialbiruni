// Everything search engines, AI tools and link previews read about a page.
// All of it comes from the MD files; nothing here needs editing by hand.

import { htmlToText } from "./text.js";

const TITLE_LENGTH = 65;

export function addSeo(model) {
  const { site, home, pages } = model;
  home.url = "/";
  home.markdownUrl = "/index.md";
  home.modified = new Date(Math.max(home.modified, site.modified));
  home.seo = homeSeo(site, home);
  for (const page of pages) page.seo = pageSeo(site, page);
  model.notFound = {
    title: `Page not found | ${site.shortName}`,
    description: "There is no page at this address.",
    robots: "noindex",
    type: "website",
  };
}

function homeSeo(site, home) {
  const description = site.description || htmlToText(home.intro?.tagline ?? "") || site.name;
  const title = site.job_title ? `${site.name} | ${site.job_title}` : site.name;
  const person = describePerson(site, home, description);

  return {
    title,
    description,
    canonical: `${site.url}/`,
    robots: ROBOTS,
    type: "profile",
    image: shareImage(site),
    jsonLd: toJsonLd([
      describeWebsite(site, description),
      {
        "@type": "ProfilePage",
        "@id": `${site.url}/#page`,
        url: `${site.url}/`,
        name: title,
        description,
        inLanguage: site.language,
        dateModified: home.modified.toISOString(),
        isPartOf: { "@id": `${site.url}/#website` },
        mainEntity: { "@id": person["@id"] },
      },
      person,
    ]),
  };
}

function pageSeo(site, page) {
  const canonical = `${site.url}${page.url}`;
  const branded = `${page.title} | ${site.shortName}`;
  const title = branded.length > TITLE_LENGTH || page.title.includes(site.shortName) ? page.title : branded;
  const image = page.image?.width ? absoluteImage(site, page.image, page.title) : shareImage(site);
  const author = { "@type": "Person", "@id": `${site.url}/#person`, name: site.name, url: `${site.url}/` };

  const main = {
    "@type": page.date ? "Article" : "WebPage",
    "@id": `${canonical}#page`,
    url: canonical,
    ...(page.date ? { headline: page.title, datePublished: page.date.toISOString(), mainEntityOfPage: canonical } : { name: page.title }),
    description: page.description,
    inLanguage: site.language,
    dateModified: page.modified.toISOString(),
    ...(image ? { image: image.url } : {}),
    author,
    ...(page.date ? { publisher: author } : { breadcrumb: { "@id": `${canonical}#breadcrumb` } }),
    isPartOf: { "@type": "WebSite", "@id": `${site.url}/#website`, name: site.name, url: `${site.url}/` },
  };

  return {
    title,
    description: page.description,
    canonical,
    robots: page.hidden ? "noindex" : ROBOTS,
    type: page.date ? "article" : "website",
    image,
    jsonLd: toJsonLd([main, {
      "@type": "BreadcrumbList",
      "@id": `${canonical}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${site.url}/` },
        { "@type": "ListItem", position: 2, name: page.title, item: canonical },
      ],
    }]),
  };
}

const ROBOTS = "index, follow, max-image-preview:large, max-snippet:-1";

function describeWebsite(site, description) {
  return {
    "@type": "WebSite",
    "@id": `${site.url}/#website`,
    url: `${site.url}/`,
    name: site.name,
    description,
    inLanguage: site.language,
    publisher: { "@id": `${site.url}/#person` },
    ...(site.maker ? { creator: describeMaker(site.maker) } : {}),
  };
}

/**
 * The "@id" is the one adjiebrotots.com gives its own Person, so search engines
 * can tell that both sites mean the same Adjie.
 */
function describeMaker({ name, url }) {
  return {
    "@type": "Person",
    ...(url ? { "@id": `${url}/#person` } : {}),
    name,
    ...(url ? { url: `${url}/` } : {}),
  };
}

/** Builds the Person from the Experience, Awards, Skills and Strengths sections. */
function describePerson(site, home, description) {
  const section = (name) => home.sections.find((s) => s.name === name)?.items ?? [];
  const experience = section("experience").filter((item) => item.at);
  const isStudy = (item) => /stud|educat|school|pendidikan/i.test(item.type ?? "");
  const names = (items) => [...new Set(items.map((item) => item.at))];

  const skills = section("skills");
  const isLanguage = (group) => /language|bahasa/i.test(group.title);
  const isCertificate = (group) => /certif|sertif/i.test(group.title);
  const chips = (groups) => groups.flatMap((group) => group.chips.map(htmlToText));

  return prune({
    "@type": "Person",
    "@id": `${site.url}/#person`,
    name: site.name,
    alternateName: site.shortName !== site.name ? site.shortName : undefined,
    url: `${site.url}/`,
    image: site.photo ? `${site.url}${site.photo.url}` : undefined,
    description,
    jobTitle: site.job_title,
    email: site.email,
    homeLocation: site.location ? { "@type": "Place", name: site.location } : undefined,
    knows: site.maker?.friend ? describeMaker(site.maker) : undefined,
    sameAs: site.links.map((link) => link.url).filter((url) => /^https?:/.test(url)),
    worksFor: names(experience.filter((item) => !isStudy(item) && item.period.ongoing))
      .map((name) => ({ "@type": "Organization", name })),
    alumniOf: names(experience.filter((item) => isStudy(item) && item.period.range && !item.period.ongoing))
      .map((name) => ({ "@type": "EducationalOrganization", name })),
    affiliation: names(experience.filter((item) => isStudy(item) && (item.period.ongoing || !item.period.range)))
      .map((name) => ({ "@type": "EducationalOrganization", name })),
    award: section("awards").map((item) =>
      [item.title, item.at].filter(Boolean).join(", ") + (item.when ? ` (${item.when})` : "")),
    knowsAbout: [...new Set([
      ...chips(skills.filter((group) => !isLanguage(group) && !isCertificate(group))),
      ...section("strengths").map((item) => item.title),
    ])],
    hasCredential: chips(skills.filter(isCertificate))
      .map((name) => ({ "@type": "EducationalOccupationalCredential", name })),
    knowsLanguage: chips(skills.filter(isLanguage))
      .map((name) => ({ "@type": "Language", name: name.replace(/\s*\(.*\)$/, "") })),
  });
}

function shareImage(site) {
  const image = site.shareImage ?? site.photo;
  return image?.width ? absoluteImage(site, image, site.name) : null;
}

function absoluteImage(site, image, alt) {
  return { url: `${site.url}${image.url}`, width: image.width, height: image.height, alt };
}

function prune(object) {
  return Object.fromEntries(Object.entries(object).filter(([, value]) =>
    value !== undefined && value !== "" && !(Array.isArray(value) && value.length === 0)));
}

function toJsonLd(graph) {
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }, null, 1).replace(/</g, "\\u003c");
}
