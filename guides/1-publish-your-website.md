# 1. Put your website online

Your website will be live at `https://YOUR-USERNAME.github.io`. It costs nothing.

![Five steps: account, unzip, upload, switch on, online][overview]

**You need:** the website zip file, an email address, and a Windows or Mac computer.

**How to read this guide:** the numbers in each picture match the numbered steps. The pictures are redrawn to match the real pages, so small details may look different on your screen. `dzakialbiruni` is an example username. Use your own.

## Step 1: Create a GitHub account

GitHub is a free service that stores your website's files and puts them online.

1. Go to [github.com/signup](https://github.com/signup) and enter your email address and a new password.
2. Choose a short **username**. It becomes your web address.
3. Click **Create account**.

![The GitHub sign-up page][account]

Follow the prompts, then confirm your email address.

## Step 2: Unzip the website

Double-click the zip file on a Mac. On Windows, right-click it and choose **Extract All**.

Open folders until you see `content` and `README.md`. That is your **website folder**.

![The website folder, with content and README.md circled][unzip]

## Step 3: Upload it with GitHub Desktop

Use this free app for the first upload. Dragging the files into the GitHub website would leave out hidden folders that your site needs.

1. Install the app from [desktop.github.com](https://desktop.github.com) and sign in with your GitHub account.
2. Open the **File** menu and click **Add local repository**. On a Mac, this menu is at the very top of the screen.

![GitHub Desktop with the File menu open][desktop-menu]

3. Click **Choose** and select your website folder.
4. A message says the folder isn't a repository yet. Click the blue link **create a repository**.

![The Add local repository window][desktop-choose]

5. Change nothing, and click **Create repository**.

![The Create a new repository window][desktop-create]

6. Click **Publish repository** at the top.

![GitHub Desktop with Publish repository in the top bar][desktop-publish]

7. In **Name**, type `YOUR-USERNAME.github.io`.
8. Remove the tick from **Keep this code private**.
9. Click **Publish repository**.

![The Publish repository window][desktop-name]

Free GitHub accounts can only publish websites from public repositories. This means anyone can see the files, so keep private documents out of this folder.

## Step 4: Switch the website on

Sign in at [github.com](https://github.com) and open the repository you just published.

1. Click **Settings**.
2. Click **Pages** on the left.
3. Under **Source**, choose **GitHub Actions**. It saves by itself.

![The Pages settings, with GitHub Actions chosen as the source][pages-source]

4. Click **Actions** at the top.
5. Click **Publish the website** on the left.
6. Click **Run workflow**.
7. Click the green **Run workflow** button.

![The Actions page, with the Run workflow box open][run]

Wait a few minutes for the green tick. The older line with a red cross is normal: it ran before you chose the source.

![A green tick next to the newest line][green-tick]

## Done

Open `https://YOUR-USERNAME.github.io`.

![The website online][live]

| If… | Do this |
|---|---|
| the page says 404 | Wait 10 minutes, then check the spelling of your username |
| the newest line in **Actions** has a red cross | Check that **Source** is **GitHub Actions**, then run it again |
| **Publish the website** is not in **Actions** | The wrong folder was uploaded. Repeat step 3 with the folder that contains `content` |

**Next:** guide 2, *Use your own domain*, or guide 3, *Add new pages*.

[overview]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/1-overview.png
[account]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/1-account.png
[unzip]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/1-unzip.png
[desktop-menu]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/1-desktop-menu.png
[desktop-choose]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/1-desktop-choose.png
[desktop-create]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/1-desktop-create.png
[desktop-publish]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/1-desktop-publish.png
[desktop-name]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/1-desktop-name.png
[pages-source]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/1-pages-source.png
[run]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/1-run.png
[green-tick]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/1-green-tick.png
[live]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/1-live.png
