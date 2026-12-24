---
title: Analytics
description: Count visits with the tool you already use.
icon: chart
order: 5
---

Set `analytics`, and Docly adds your tool's script to every page.

## Choose a tool

| If you want | Try |
|---|---|
| Free and simple, on a site that uses Cloudflare | Cloudflare Web Analytics |
| Custom events and longer history, without cookies | Plausible, Fathom, Umami or Simple Analytics |
| Links to Google Ads and Search Console | Google Analytics |

:::note Cookies
Google Analytics sets cookies, so you may need to ask readers first. The others say they don't use them.
:::

## Set it up

:::tabs
@tab Cloudflare
**Is your domain proxied by Cloudflare?** You don't need any code. Turn on Web Analytics for the domain in Cloudflare's dashboard.

Otherwise, use the token from the dashboard:

```js
docly({
  analytics: {
    src: "https://static.cloudflareinsights.com/beacon.min.js",
    "data-cf-beacon": '{"token":"XXXXXXXXXX"}',
  },
});
```
@tab Google
```js
docly({ analytics: "G-XXXXXXXXXX" });
```
@tab Plausible
Copy the snippet from your site's settings in Plausible into `headScripts`:

```js
docly({ headScripts: `<!-- the snippet from Plausible -->` });
```

If you have the older script, use this:

```js
docly({
  analytics: {
    src: "https://plausible.io/js/script.js",
    "data-domain": "docs.example.com",
  },
});
```
@tab Fathom
```js
docly({
  analytics: {
    src: "https://cdn.usefathom.com/script.js",
    "data-site": "ABCDEFGH",
    "data-spa": "auto",
  },
});
```
@tab Umami
```js
docly({
  analytics: {
    src: "https://analytics.example.com/script.js",
    "data-website-id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  },
});
```
@tab Simple Analytics
```js
docly({ analytics: "https://scripts.simpleanalyticscdn.com/latest.js" });
```
:::

## In .NET

:::tabs
@tab Google
```csharp
app.MapDocly("/docs", o => o.WithAnalytics("G-XXXXXXXXXX"));
```
@tab Any other tool
```csharp
app.MapDocly("/docs", o => o.WithAnalytics(
    "https://cdn.usefathom.com/script.js",
    new Dictionary<string, string>
    {
        ["data-site"] = "ABCDEFGH",
        ["data-spa"] = "auto",
    }));
```
:::

## What you can pass

| Value | Docly adds |
|---|---|
| A string that starts with `G-` | Google's full snippet |
| Any other string | A script with that address |
| An object | A script with that `src` and your other attributes |

## Use another tool

Put its HTML in `headScripts` (`WithHeadScripts` in .NET). It's added to every page as it is.
