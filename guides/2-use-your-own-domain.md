# 2. Use your own domain

Change `YOUR-USERNAME.github.io` into your own name, such as `dzakialbiruni.com`.

![Five steps: buy, tell GitHub, connect, secure, done][overview]

**You need:** your website online (guide 1) and a way to pay online.

The numbers in each picture match the numbered steps. The pictures are redrawn to match the real pages, so small details may look different on your screen.

## Step 1: Buy the domain

A domain is a web address that you rent by the year. Search for your name in one of these shops:

| Shop | Price of a .com | Good to know |
|---|---|---|
| [Cloudflare](https://www.cloudflare.com/products/registrar/) | About US$11 a year | Same price every year |
| [Porkbun](https://porkbun.com) | About US$12 a year | Same price every year |
| [Hostinger Indonesia](https://www.hostinger.com/id/tld/domain-com) | About Rp110,000 the first year, then Rp210,000 | Prices in rupiah |

Prices were checked in December 2026. Compare the **renewal** price, because the first year is often a promotion.

- **Buy only the domain.** You don't need hosting, a website builder or an SSL certificate. GitHub gives you hosting and security for free.
- **Turn on auto-renew.** If the domain expires, someone else can buy it.

## Step 2: Tell GitHub

Do this before step 3, so nobody else can use your domain on GitHub.

1. Open your repository on GitHub and click **Settings**.
2. Click **Pages** on the left.
3. Under **Custom domain**, type your domain.
4. Click **Save**.

![The Pages settings, with the domain typed in][custom-domain]

A warning about DNS is normal for now. The next step fixes it.

## Step 3: Connect the domain

DNS records tell the internet where your domain leads. Sign in to the shop and open your domain.

1. Open the page called **DNS** or **DNS records**. Delete any A, AAAA, ALIAS or CNAME records that came with the domain. Keep MX and TXT records, which are for email.
2. Click **Add record**.
3. Copy one line of the table below into the form.
4. Click **Save**. Repeat steps 2 to 4 until all five lines are in.

| Type | Name | Value |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `YOUR-USERNAME.github.io` |

![Adding the third record on Cloudflare][dns]

This picture shows Cloudflare. Other shops look different, but ask for the same type, name and value.

- **If the shop doesn't accept `@`,** leave the name empty or type your full domain.
- **On Cloudflare,** set **Proxy status** to **DNS only** (grey cloud) for all five.

## Step 4: Finish

Go back to **Settings → Pages** on GitHub.

1. Wait for **DNS check successful**. This can take from a few minutes to 24 hours.
2. Tick **Enforce HTTPS**. This gives visitors a secure connection. If you can't click it yet, try again later that day.
3. Click **Actions → Publish the website → Run workflow** one more time. This gives Google and AI tools your new address.

![The Pages settings, with DNS check successful and Enforce HTTPS ticked][finish]

## Done

Your website is at your own domain. The old `github.io` address sends visitors there.

| If… | Do this |
|---|---|
| the DNS check still fails after a day | Compare your five records with the table, one by one |
| **Enforce HTTPS** stays grey after a day | In **Custom domain**, click **Remove**, type the domain again, and click **Save** |

**Next:** guide 3, *Add new pages*, or guide 4, *Get found on Google and Bing*.

[overview]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/2-overview.png
[custom-domain]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/2-custom-domain.png
[dns]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/2-dns.png
[finish]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/6c71627436434b983968e48933de55f15fafd3a7/guides/images/2-finish.png
