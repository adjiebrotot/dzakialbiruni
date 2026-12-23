# 4. Get found on Google and Bing

Tell Google and Bing that your website exists, so people can find it by searching your name. It's free, and you only do it once.

![Five steps: check, Google, page list, Bing, found][overview]

**You need:** your own domain working (guide 2) and a Google account.

The numbers in each picture match the numbered steps. The pictures are redrawn to match the real pages, so small details may look different on your screen. Replace `dzakialbiruni.com` with your own domain.

## Step 1: Check your page list

Open `https://dzakialbiruni.com/sitemap.xml`. This list, called a **sitemap**, tells search engines which pages you have. Your website updates it by itself.

![The sitemap, with the address of the first page circled][check]

The addresses must start with your own domain. If they still show `github.io`, go to GitHub, click **Actions → Publish the website → Run workflow**, and look again after the green tick.

## Step 2: Show Google the domain is yours

Open [Google Search Console](https://search.google.com/search-console/about), click **Start now**, and sign in.

1. Use the **Domain** box on the left.
2. Type your domain, without `https://` or `www`.
3. Click **Continue**.

![The Search Console welcome page][google-start]

4. Keep **TXT** as the record type.
5. Click **Copy**, and leave this window open. You will click number 7 later.

![The window with Google's code][google-code]

6. In a new tab, open the DNS page of your domain shop, as in guide 2. Add one record: type **TXT**, name `@`, and paste the code as the content. Click **Save**.

![Adding the TXT record on Cloudflare][txt-record]

7. Go back to the Google window and click **Verify**.

Keep this TXT record. Google checks it again from time to time.

## Step 3: Give Google your page list

1. Click **Sitemaps** on the left.
2. Type `https://dzakialbiruni.com/sitemap.xml`.
3. Click **Submit**.
4. Look for **Success**. If you see something else, check again the next day.

![The Sitemaps page][google-sitemap]

## Step 4: Ask Google to visit

1. Paste `https://dzakialbiruni.com/` in the bar at the top and press Enter.
2. Click **Request indexing**.

![The URL inspection page][google-inspect]

Google's visit can take from a few days to a few weeks. You can do the same for an important new page.

## Step 5: Copy everything to Bing

1. Open [Bing Webmaster Tools](https://www.bing.com/webmasters/about) and sign in.
2. Under **Google Search Console**, click **Import**.
3. Sign in with the same Google account and click **Allow**.
4. Select your website and click **Import**.

![The Bing Webmaster Tools page with the Import button][bing-import]

Bing copies the proof and the page list from Google, so there is nothing else to fill in. If you don't see this page, open the list of sites at the top left and click **Add a site**.

## AI tools

AI tools have no sign-up page. They find you in these ways:

| AI tool | How it finds you |
|---|---|
| Google's AI answers | Through Google Search (steps 2 to 4) |
| Microsoft Copilot | Through Bing (step 5) |
| ChatGPT | With its own visitor, which your website already lets in |

What you write helps most:

- **Say who, what and where in the first paragraph.** Use your full name.
- **Give real numbers, dates and names.** They are easy to quote.
- **Put your website link on your LinkedIn profile.** Links help search engines find you.

## Done

After a week or two, search Google for `site:dzakialbiruni.com`. The results are your pages that Google knows.

| If… | Do this |
|---|---|
| Google can't find the TXT record | Click **Verify later** and try again the next day. It can take up to 3 days |
| Google shows your shop's name instead of a code | Choose **Any DNS provider** in the list at the top of that window |
| a page isn't on Google after a month | Paste its address in the top bar, as in step 4. Google tells you why |

Registering helps Google and Bing find you. It doesn't promise a high place in the results or a mention in an AI answer.

[overview]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/4-overview.png
[check]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/4-check.png
[google-start]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/4-google-start.png
[google-code]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/4-google-code.png
[txt-record]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/4-txt-record.png
[google-sitemap]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/4-google-sitemap.png
[google-inspect]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/4-google-inspect.png
[bing-import]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/4-bing-import.png
