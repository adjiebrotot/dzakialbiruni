# dzakialbiruni.com

The personal website of Muhamad Dzaki Albiruni. Every word on it comes from a Markdown file (a plain text file ending in `.md`) in the [`content`](content) folder. You never need to touch the other folders.

**Picture guides:** [1. Put your website online](guides/1-publish-your-website.md) · [2. Use your own domain](guides/2-use-your-own-domain.md) · [3. Add new pages](guides/3-add-new-pages.md) · [4. Get found on Google and Bing](guides/4-get-found-on-google-and-bing.md)

## Change some text

1. Open the [`content`](content) folder and click the file you want to change.
   - Main page: [`content/home`](content/home), one file per section
   - Other pages: [`content/pages`](content/pages), one file per page
   - Name, email, status, links, top button and the “Website made by” line: [`content/site.md`](content/site.md)
2. Click the pencil icon (**Edit this file**).
3. Change the text, then click **Commit changes**.

The site updates itself, usually within a few minutes.

## Add a page

1. Write your page in any text editor and save it as an `.md` file, for example `speaking.md`.
2. Open [`content/pages`](content/pages) and click **Add file → Upload files**.
3. Drop the file in and click **Commit changes**.

Your page is now at `dzakialbiruni.com/speaking` and in the menu. The smallest page that works is:

```md
# Speaking

I speak about partnerships and fintech.
```

**The file name is the address.** `My Projects.md` becomes `/my-projects`.

| If you… | then… |
|---|---|
| upload a file with exactly the same name | it replaces the old page |
| upload `my-projects.md` when `My Projects.md` exists | both are shown. The older one keeps `/my-projects`, and the newer one is at `/my-projects-2` |
| delete a file | the page disappears |

## Optional settings

Put these at the very top of a page, between two `---` lines. Leave out any you don't need.

```md
---
title: Speaking and workshops
menu: Speaking
description: Talks and workshops by Dzaki Albiruni on partnerships, payments and fintech.
style: cards
image: stage.jpg
order: 3
---
```

| Setting | What it does |
|---|---|
| `title` | The big title. Also what Google shows |
| `menu` | A shorter name for the menu |
| `description` | One or two sentences for Google, AI tools and link previews, up to 160 characters |
| `style` | How the page looks. See below |
| `image` | The picture shown when someone shares the link |
| `date` | For articles, for example `2026-12-31` |
| `order` | Place in the menu. Lower numbers come first |
| `hidden` | `yes` keeps the page online for people with the link, but out of the menu and Google |

## Page styles

Each `## heading` becomes one item, and `style` decides how the items look.

| `style:` | Each `##` becomes |
|---|---|
| `text` | a normal heading (this is the default) |
| `cards` | a card, with Gallery, Table and Timeline views |
| `table` | a row in a list |
| `tags` | a box of labels, one for each `-` line |
| `accordion` | a line that opens when clicked |

For `cards` and `table`, you can add details right under the heading:

```md
## Mall Blitzing
At: Bank Central Asia (BCA)
Where: Greater Jakarta, Indonesia
When: Jun 2023 – Feb 2025
Type: Work
Tags: Banking, Go-to-market
Link: porto.md
Cover: >Rp10 trillion
Image: mall.jpg

What happened, in a sentence or two.
```

All of them are optional. `Cover` is the large text on a card, and `Image` shows a picture there instead.

## Text, links and pictures

| Write | To get |
|---|---|
| `**bold**` | **bold** |
| `*accent*` | *italics*, or the accent lettering in a title |
| `` `label` `` | a small label |
| `- item` | a list |
| `[my portfolio](porto.md)` | a link to another page |
| `[LinkedIn](https://…)` | a link to another site |
| `![What the picture shows](stage.jpg)` | a picture |

Upload pictures to [`content/images`](content/images) first, as JPG or PNG. Large photos are made smaller for you, and hidden camera details such as location are removed from the website copy. The original you upload stays visible in this repository.

## Blocks

```md
::: callout
A highlighted note.
:::

::: numbers
- **2,500+** strategic partners
- **10+ years** of mentoring
:::

::: quote
by: Name, Company
What they said.
:::

::: video
title: What the video is about
https://www.youtube.com/watch?v=…
:::

::: columns
Left side
---
Right side
:::
```

You can also put HTML straight into a page, or make your own block: each file in [`content/components`](content/components) becomes one. The skill below can do that for you.

## Let Claude make a page

Open this repository in [Claude Code](https://claude.ai/code) and ask, for example, “Make me a page about my speaking work”, or type `/new-pages`. Claude asks a few questions, writes the page and shows you a preview. When you say yes, it opens a pull request, and the page goes online when you click **Merge pull request**.

## If something looks wrong

Open the **Actions** tab and click the latest run. Its summary lists anything to fix in plain words, such as a missing picture. If a run fails, the previous version of the site stays online.

To undo a change, open the file, click **History**, and copy back the older text.

---

## For whoever sets up the site

One-time steps:

1. **Settings → Pages → Source:** choose **GitHub Actions**.
2. **Settings → Pages → Custom domain:** enter `dzakialbiruni.com`.
3. At the domain registrar, add these records:

   | Type | Name | Value |
   |---|---|---|
   | A | `@` | `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` |
   | CNAME | `www` | `USERNAME.github.io`, with the username of the account that owns this repository |

4. When the domain works, tick **Enforce HTTPS**, then run **Actions → Publish the website → Run workflow** once so the page addresses given to Google use the new domain.
5. If the repository is not in Dzaki's own account, **Settings → Collaborators:** give Dzaki write access.

Working on the code needs Node 22 or newer:

```bash
npm install
npm start        # preview at http://localhost:8080
npm run check    # list anything to fix in content/
npm test
```

| Folder | What is in it |
|---|---|
| `content/` | All text and pictures |
| `lib/` | Reads the MD files: settings, addresses, items, blocks, SEO, checks |
| `src/` | Page templates, styles, browser script, and the files for search engines and AI tools |
| `.claude/skills/new-pages/` | The skill for making pages with Claude |
| `docs/design-system.md` | Colours, type, spacing and components |
