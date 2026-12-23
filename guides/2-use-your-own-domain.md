# 2. Use your own domain

Change `YOUR-USERNAME.github.io` into your own name, such as `dzakialbiruni.com`.

![Five steps: buy, tell GitHub, connect, secure, done][overview]

**You need:** your website online (guide 1) and a way to pay online.

The numbers in each picture match the numbered steps.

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

![Typing the domain in the Pages settings][custom-domain]

A warning about DNS is normal for now. The next step fixes it.

## Step 3: Connect the domain

DNS records tell the internet where your domain leads. Sign in to the shop, open your domain, and find **DNS** or **DNS records**.

1. Delete any A, AAAA, ALIAS or CNAME records that came with the domain. Keep MX and TXT records, which are for email.
2. Add the five records in this table, one at a time.

| Type | Name | Value |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `YOUR-USERNAME.github.io` |

![Adding a DNS record: type, name, value, save][dns]

- **If the shop doesn't accept `@`,** leave the name empty or type your full domain.
- **On Cloudflare,** set **Proxy status** to **DNS only** (grey cloud) for all five.

## Step 4: Finish

Go back to **Settings → Pages** on GitHub.

1. Wait for **DNS check successful**. This can take from a few minutes to 24 hours.
2. Tick **Enforce HTTPS**. This gives visitors a secure connection. If you can't click it yet, try again later that day.
3. Click **Actions → Publish the website → Run workflow** one more time. This gives Google and AI tools your new address.

![DNS check successful and Enforce HTTPS ticked][finish]

## Done

Your website is at your own domain. The old `github.io` address sends visitors there.

| If… | Do this |
|---|---|
| the DNS check still fails after a day | Compare your five records with the table, one by one |
| **Enforce HTTPS** stays grey after a day | In **Custom domain**, click **Remove**, type the domain again, and click **Save** |

**Next:** guide 3, *Add new pages*.

[overview]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/4eae1e671ddbea6b4d2efac4b07ad492037bb304/guides/images/2-overview.png
[custom-domain]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/4eae1e671ddbea6b4d2efac4b07ad492037bb304/guides/images/2-custom-domain.png
[dns]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/4eae1e671ddbea6b4d2efac4b07ad492037bb304/guides/images/2-dns.png
[finish]: https://raw.githubusercontent.com/adjiebrotot/dzakialbiruni/4eae1e671ddbea6b4d2efac4b07ad492037bb304/guides/images/2-finish.png
