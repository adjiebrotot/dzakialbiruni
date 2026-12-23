# 1. Put your website online

Your website will be live at `https://YOUR-USERNAME.github.io`. It costs nothing.

![Five steps: account, unzip, upload, switch on, online][overview]

**You need:** the website zip file, an email address, and a Windows or Mac computer.

**How to read this guide:** the numbers in each picture match the numbered steps. The pictures are simplified drawings, and `dzakialbiruni` is an example username. Use your own.

## Step 1: Create a GitHub account

GitHub is a free service that stores your website's files and puts them online.

1. Go to [github.com/signup](https://github.com/signup) and enter your email address and a new password.
2. Choose a short **username**. It becomes your web address.

![The sign-up form, and the web address made from the username][account]

Follow the prompts, then confirm your email address.

## Step 2: Unzip the website

Double-click the zip file on a Mac. On Windows, right-click it and choose **Extract All**.

Open folders until you see `content` and `README.md`. That is your **website folder**.

![The website folder contains content and README.md][folder]

## Step 3: Upload it with GitHub Desktop

Use this free app for the first upload. Dragging the files into the GitHub website would leave out hidden folders that your site needs.

1. Install the app from [desktop.github.com](https://desktop.github.com) and sign in with your GitHub account.
2. Open the **File** menu and click **Add local repository**.
3. Click **Choose** and select your website folder.
4. Click the blue link **create a repository**.
5. Change nothing, and click **Create repository**.

![Adding the website folder in GitHub Desktop][desktop-add]

6. Click **Publish repository** at the top.
7. In **Name**, type `YOUR-USERNAME.github.io`.
8. Remove the tick from **Keep this code private**.
9. Click **Publish repository**.

![Naming and publishing the repository][desktop-publish]

Free GitHub accounts can only publish websites from public repositories. This means anyone can see the files, so keep private documents out of this folder.

## Step 4: Switch the website on

Sign in at [github.com](https://github.com) and open the repository you just published.

1. Click **Settings**.
2. Click **Pages** on the left.
3. Under **Source**, choose **GitHub Actions**. It saves by itself.
4. Click **Actions** at the top.
5. Click **Publish the website** on the left.
6. Click **Run workflow**, then the green **Run workflow** button.

![Choosing GitHub Actions as the source, then running the workflow][switch-on]

Wait a few minutes for the green tick. An older line with a red cross is normal: it ran before step 3.

## Done

Open `https://YOUR-USERNAME.github.io`.

![The website online][live]

| If… | Do this |
|---|---|
| the page says 404 | Wait 10 minutes, then check the spelling of your username |
| the newest line in **Actions** has a red cross | Check that **Source** is **GitHub Actions**, then run it again |
| **Publish the website** is not in **Actions** | The wrong folder was uploaded. Repeat step 3 with the folder that contains `content` |

**Next:** guide 2, *Use your own domain*, or guide 3, *Add new pages*.

[overview]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/4eae1e671ddbea6b4d2efac4b07ad492037bb304/guides/images/1-overview.png
[account]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/4eae1e671ddbea6b4d2efac4b07ad492037bb304/guides/images/1-account.png
[folder]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/4eae1e671ddbea6b4d2efac4b07ad492037bb304/guides/images/1-folder.png
[desktop-add]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/4eae1e671ddbea6b4d2efac4b07ad492037bb304/guides/images/1-desktop-add.png
[desktop-publish]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/4eae1e671ddbea6b4d2efac4b07ad492037bb304/guides/images/1-desktop-publish.png
[switch-on]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/4eae1e671ddbea6b4d2efac4b07ad492037bb304/guides/images/1-switch-on.png
[live]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/4eae1e671ddbea6b4d2efac4b07ad492037bb304/guides/images/1-live.png
