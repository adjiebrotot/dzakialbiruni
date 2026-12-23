# 3. Add new pages

One MD file is one page. You can write the file yourself, or ask Claude. The numbers in each picture match the numbered steps. The GitHub and Claude pictures are redrawn to match the real pages, so small details may look different on your screen.

![Way 1: write, upload, online. Way 2: ask, preview, approve, online][two-ways]

## Five words you will see

| Word | What it means |
|---|---|
| **Repository** (repo) | Your website's folder on GitHub |
| **Commit** | Save a change |
| **Branch** | A separate copy for trying changes. The copy called `main` is your live website |
| **Pull request** (PR) | A question: “Can this change go on the live website?” |
| **Merge** | Your answer: “Yes” |

Way 1 needs only **commit**. In way 2, Claude does everything except **merge**.

---

## Way 1: Write it yourself

### 1. Download a page to start from

1. Open your repository on GitHub and click the `content` folder, then `pages`.

![The repository page, with the content folder circled][open-folder]

2. Click `about.md`.
3. Click the download button.

![The about.md page, with the download button circled][download]

### 2. Edit it

Open the free editor at [tool.adjiebrotots.com/mdtopdf](https://tool.adjiebrotots.com/mdtopdf/).

1. Drop your file in.

![The editor before a file is added][editor-drop]

2. Click **Edit**.

![The editor showing about.md, with the Edit button circled][editor-edit]

3. Change the text, then click **⬇ MD** to download it.

![The text open for editing, with the MD button circled][editor-save]

**Preview** in the editor is only a rough view. Pictures and `:::` boxes appear properly on your website.

### 3. What to type

![An MD file next to the page it makes][md-to-page]

| Type this | To get |
|---|---|
| `## Topics` | A heading |
| `**bold**` | **bold** |
| `- Payment partnerships` | A list |
| `[my portfolio](porto.md)` | A link to another page |
| `[LinkedIn](https://www.linkedin.com)` | A link to another website |
| `![Dzaki on stage](stage.jpg)` | A picture |

- **Leave an empty line** between paragraphs.
- **The top part, between the two `---` lines,** holds the page's title and the description that Google shows. If you started from `about.md`, change every line there or delete it.
- **For a picture,** first upload it to `content/images`, the same way as in step 5.

### 4. Name the file

The file name is the web address. Check it before you upload:

| File name | What happens |
|---|---|
| `speaking.md` | A new page at `/speaking` |
| `about.md` | It **replaces** your About page. Do this to update a page |
| `about (1).md` | A second page at `/about-1`. Computers add the `(1)` to repeated downloads, so rename the file first |

### 5. Upload it

In `content/pages` on GitHub:

1. Click **Add file**.
2. Click **Upload files**.

![The pages folder, with the Add file menu open][add-file]

3. Drag your file in.
4. Click **Commit changes**.

![The upload page, with the file added][upload]

The page is online and in the menu within a few minutes.

---

## Way 2: Ask Claude

This needs a paid Claude plan. Pro costs US$20 a month (December 2026).

### 1. Connect Claude, the first time only

1. Open [claude.ai/code](https://claude.ai/code) and sign in.
2. Connect your GitHub account when asked.
3. Install the **Claude GitHub App** and give it access to your website's repository.

### 2. Give Claude the ingredients

1. Choose your website's repository in the folder menu under the box.
2. Write your request, and attach pictures or files if you have them.
3. Send it.

![Claude Code in the browser, with a request typed in][ask-claude]

Copy this and fill it in:

```text
Use the new-pages skill to make a page about [topic].
It is for [who will read it].
Facts: [paste your notes, dates and numbers]
Show it as [cards / a table / questions and answers / normal text].
```

Claude asks about anything missing, then shows you a preview. Ask for changes in your own words until you like it.

### 3. Merge it

1. Tell Claude: “Looks good, open the pull request.” Then open the link it gives you.
2. Click **Merge pull request**.

![The pull request page, with Merge pull request circled][merge]

3. Click **Confirm merge**.

![The same page, with Confirm merge circled][confirm]

The page is online within a few minutes. Changed your mind? Click **Close pull request** instead, and your website stays as it is.

---

## Good to know

| You want to… | Do this |
|---|---|
| check that a page is online | Open **Actions**. A green tick means it is published |
| see what to fix | Click the newest line in **Actions** and read the summary |
| remove a page | Open the file, click **⋯**, then **Delete file**, then **Commit changes** |
| undo a merge | Open the pull request, click **Revert**, then merge the new pull request |
| make cards, tables or boxes | Open `README.md` in your repository for examples |

[two-ways]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/3-two-ways.png
[open-folder]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/3-open-folder.png
[download]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/3-download.png
[editor-drop]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/3-editor-drop.png
[editor-edit]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/3-editor-edit.png
[editor-save]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/3-editor-save.png
[md-to-page]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/3-md-to-page.png
[add-file]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/3-add-file.png
[upload]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/3-upload.png
[ask-claude]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/3-ask-claude.png
[merge]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/3-merge.png
[confirm]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/3-confirm.png
