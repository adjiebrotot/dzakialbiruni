// Menu, search, view buttons and filters. The site reads fine without it.

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const base = document.documentElement.dataset.base || "/";

/* Menu on small screens */
const sidebar = $("#sidebar");
const menuButton = $("[data-menu-button]");
const backdrop = $("[data-menu-close]");

function toggleMenu(open) {
  sidebar.classList.toggle("is-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  backdrop.hidden = !open;
  if (open) $("a, button", sidebar).focus();
}
const menuIsOpen = () => sidebar.classList.contains("is-open");

menuButton.addEventListener("click", () => toggleMenu(!menuIsOpen()));
backdrop.addEventListener("click", () => toggleMenu(false));
sidebar.addEventListener("click", (event) => {
  if (event.target.closest("a") && menuIsOpen()) toggleMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuIsOpen()) {
    toggleMenu(false);
    menuButton.focus();
  }
});
document.addEventListener("focusin", (event) => {
  if (menuIsOpen() && !sidebar.contains(event.target) && event.target !== menuButton) toggleMenu(false);
});

/* Highlight the section being read */
const sections = $$("[data-section]");
if (sections.length) {
  const crumb = $("[data-current-section]");
  const links = new Map($$("[data-section-link]").map((link) => [link.dataset.sectionLink, link]));
  const update = () => {
    const line = innerHeight * 0.3;
    const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
    const current = atEnd ? sections.at(-1)
      : sections.findLast((section) => section.getBoundingClientRect().top <= line) ?? sections[0];
    for (const [slug, link] of links) {
      if (slug === current.id) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }
    crumb.textContent = current === sections[0] ? crumb.dataset.name : current.dataset.section;
  };
  crumb.dataset.name = crumb.textContent;
  let waiting = false;
  addEventListener("scroll", () => {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(() => {
      waiting = false;
      update();
    });
  }, { passive: true });
  update();
}

/* Gallery / Table / Timeline, and filters */
for (const collection of $$("[data-collection]")) {
  const switcher = $(".switcher", collection);
  if (!switcher) continue;
  switcher.hidden = false;
  const list = $("ul", collection);
  const items = [...list.children];

  switcher.addEventListener("click", ({ target }) => {
    const button = target.closest("button");
    if (!button) return;
    for (const other of $$("button", switcher)) other.setAttribute("aria-pressed", String(other === button));

    if ("viewButton" in button.dataset) {
      const view = button.dataset.viewButton;
      collection.dataset.view = view;
      const newestFirst = (a, b) => (a.dataset.sort < b.dataset.sort ? 1 : a.dataset.sort > b.dataset.sort ? -1 : 0);
      list.append(...(view === "timeline" ? [...items].sort(newestFirst) : items));
    } else {
      const type = button.dataset.filterButton;
      for (const item of items) item.hidden = Boolean(type) && item.dataset.type !== type;
    }
  });
}

/* A link to a closed item opens it */
function openTarget() {
  const target = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (!target) return;
  const details = target.matches("details") ? target : $("details", target.matches(".row") ? target : document.createElement("i"));
  if (details) details.open = true;
}
addEventListener("hashchange", openTarget);
openTarget();

/* Search */
const search = $("#search");
const input = $("#search-input");
const results = $("#search-results");
const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
$("[data-search-key]").textContent = isMac ? "⌘K" : "Ctrl K";
let index;

async function openSearch() {
  if (menuIsOpen()) toggleMenu(false);
  if (!search.open) search.showModal();
  input.select();
  index ??= fetch(`${base}search.json`).then((response) => response.json());
  try {
    await index;
  } catch {
    index = undefined;
  }
  showResults();
}

async function showResults() {
  const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
  const entries = (await index) ?? [];
  if (words.length === 0) {
    render(entries.filter((entry) => ["Main page", "Page"].includes(entry.place)), words);
    return;
  }
  const scored = [];
  for (const entry of entries) {
    const title = entry.title.toLowerCase();
    const text = `${title} ${entry.place} ${entry.text}`.toLowerCase();
    if (!words.every((word) => text.includes(word))) continue;
    scored.push({ entry, score: words.filter((word) => title.includes(word)).length });
  }
  render(scored.sort((a, b) => b.score - a.score).slice(0, 12).map(({ entry }) => entry), words);
}

function render(entries, words) {
  results.replaceChildren(...entries.map((entry) => {
    const item = document.createElement("li");
    const link = document.createElement("a");
    const title = document.createElement("b");
    const small = document.createElement("small");
    link.href = base + entry.url;
    title.textContent = entry.title;
    small.append(`${entry.place} · `, ...snippet(entry.text, words));
    link.append(title, small);
    item.append(link);
    return item;
  }));
  if (entries.length === 0) {
    const empty = document.createElement("li");
    empty.className = "search__empty";
    empty.textContent = `Nothing found for “${input.value.trim()}”.`;
    results.append(empty);
  }
}

function snippet(text, words) {
  const at = words.length ? text.toLowerCase().indexOf(words[0]) : -1;
  const from = at > 50 ? text.lastIndexOf(" ", at - 30) + 1 : 0;
  const part = text.slice(from, from + 120);
  const nodes = [from > 0 ? "…" : ""];
  const hit = at - from;
  if (at < 0 || hit >= part.length) nodes.push(part);
  else {
    const mark = document.createElement("mark");
    mark.textContent = part.slice(hit, hit + words[0].length);
    nodes.push(part.slice(0, hit), mark, part.slice(hit + words[0].length));
  }
  if (from + 120 < text.length) nodes.push("…");
  return nodes;
}

$("[data-search-button]").addEventListener("click", openSearch);
input.addEventListener("input", showResults);
input.addEventListener("keydown", (event) => {
  if (event.key !== "Enter") return;
  event.preventDefault();
  $("a", results)?.click();
});
results.addEventListener("click", (event) => {
  if (event.target.closest("a")) search.close();
});
search.addEventListener("click", (event) => {
  if (event.target === search) search.close();
});
document.addEventListener("keydown", (event) => {
  if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
    event.preventDefault();
    openSearch();
  }
});
