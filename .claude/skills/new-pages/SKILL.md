---
name: new-pages
description: Creates or updates a page on Dzaki's website by writing a Markdown file in content/pages, with search-engine and AI-friendly text and, when needed, a custom HTML block. Use when someone asks for a new page, a portfolio entry, an article, an event or landing page, a change to an existing page, or a custom element such as a gallery, form, map or testimonial. Trigger phrases include "make me a page", "add a page", "buatkan halaman", "new page about", and /new-pages.
---

# New pages

The person asking is not technical. Use everyday words, do the work for them, and never ask them to edit HTML, CSS or JS. Reply in the language they write in. Write the page in English unless they ask for another language.

Each MD file in `content/pages/` is one page, and the file name is the address: `speaking.md` → `/speaking`. The README lists every setting, style and block.

## 1. Find out what the page needs

Ask only for what is missing, in one message:

- What is the page about, and who is it for?
- What should it say? Notes, a CV or a pasted text are fine.
- Are there pictures?

**Never invent facts.** Names, numbers, dates, quotes, results and opinions come from the person, or from files already in `content/`. If something is missing, ask or leave it out. Don't write placeholder text.

## 2. Settle the address

1. Run `npm install` if `node_modules` is missing, then `npm run check` to see the pages that exist.
2. Choose a short name: lowercase words with dashes, such as `speaking` or `case-study-bca`.
3. If the name is taken, or differs only in capitals or spaces, ask: update that page, or use a new name? Never overwrite a page without asking.

## 3. Choose the simplest thing that works

Go down this list only as far as you need to:

1. **Plain MD with a style.** Start from the closest file in `templates/`:

   | Template | Good for |
   |---|---|
   | `text.md` | a story, a service, an event, a landing page |
   | `article.md` | a blog post or opinion, with a date |
   | `cards.md` | projects, talks, case studies |
   | `table.md` | a timeline, publications, a list with dates |
   | `tags.md` | skills, tools, topics |
   | `accordion.md` | questions and answers |

2. **Ready-made blocks:** `numbers`, `callout`, `quote`, `video`, `columns`.
3. **A new block.** One HTML file in `content/components/`, with the words still in the MD file. Read `components.md` in this folder first.
4. **HTML in the MD file,** for a one-off such as an embedded map or form. Keep it short.

Change only files in `content/`. Don't edit `src/` or `lib/` for a page. If a request can't be done inside `content/`, say so and explain what it would take.

## 4. Write for people, search engines and AI tools

The site adds the technical parts itself: page tags, structured data, sitemap, `llms.txt` and share previews. The words are your job.

- **`title`:** specific, up to 60 characters. “Payment partnerships in Indonesia” beats “My work”. Different from every other page.
- **`menu`:** one or two words, when the title is long.
- **`description`:** one or two full sentences, 120 to 160 characters, saying what the page offers.
- **First paragraph:** answers the main question at once, and makes sense when quoted alone. Say who, what and where, with full names: “Dzaki Albiruni”, “Bank Central Asia (BCA)”.
- **Headings:** `##` for parts and `###` below them, without skipping a level. Describe the content, and use the words people would search for.
- **Facts:** concrete numbers, dates and names, each in a sentence that stands on its own.
- **Pictures:** put them in `content/images/`, and describe what is visible: `![Dzaki presenting to retail partners in Jakarta](talk.jpg)`.
- **Links:** at least one to a related page, such as `[my portfolio](porto.md)`, with words that say where it goes.
- **Style:** short sentences, no buzzwords, no repeated keywords.

Don't promise a Google ranking or a mention in AI answers.

## 5. Check it

```bash
npm run check -- --strict
npm run build
```

Fix every warning and tip about your page. If one about another file was there before, mention it and leave that file alone.

Then look at the page yourself at desktop and phone width. In a cloud session, take screenshots with the browser that is installed there and send them. On the person's own computer, run `npm start` and give them the link, `http://localhost:8080/<name>/`. Check that nothing is cut off, pictures show, and any new block works by keyboard.

## 6. Show it, then publish only after a yes

Show the preview and say in a few lines what the page contains, its address, and anything you left out for lack of facts. Then ask: “Do you want me to open a pull request to publish this page?”

After a clear yes:

1. Commit only this page's files on a branch, with a message such as `Add speaking page`.
2. Push the branch and open a pull request into `main`. Don't push to `main` yourself: the person publishes the page by merging.
3. Give them the link and tell them to click **Merge pull request**, then **Confirm merge**. Tell them the page's address, and that it appears within a few minutes.
