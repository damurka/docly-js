---
title: Security policy
description: Use Docly on a site with a strict Content-Security-Policy.
icon: shield
order: 10.5
---

A Content-Security-Policy is a header that tells browsers which files a page may load. If your site sends one, use this page to see what Docly needs.

No policy on your site? You can skip this page.

## A policy that works

```text
default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'
```

You don't need `'unsafe-inline'`, hashes or nonces: Docly's scripts and styles are all files. Your own `customCss` and `accentColor` work too.

`data:` is for small icons in Docly's styles.

## Send it

:::tabs
@tab ASP.NET Core
```csharp title="Program.cs"
app.Use((context, next) =>
{
    context.Response.Headers.ContentSecurityPolicy =
        "default-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'";
    return next(context);
});

app.MapDocly("/docs");
```
@tab Express
```js title="server.js"
app.use((req, res, next) => {
  res.setHeader("Content-Security-Policy",
    "default-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'");
  next();
});

app.use("/docs", docly({ spec: "/openapi.json" }));
```
:::

Put it before Docly, so its pages get the header too.

## When you need more

Add only the lines for what you use:

| You use | Add |
|---|---|
| [Diagrams](../writing/markdown.md#diagrams) | `script-src https://cdn.jsdelivr.net` and `style-src 'unsafe-inline'` |
| Try it, with an API at another address | `connect-src https://api.example.com` |
| Sign-in for Try it | `connect-src` with your sign-in server's address |
| [Google Analytics](analytics.md) | `script-src https://www.googletagmanager.com` and the `connect-src` addresses Google lists |
| [Videos](../writing/markdown.md#videos) from YouTube or Vimeo | `frame-src https://www.youtube-nocookie.com https://player.vimeo.com` |
| Pictures from another site | `img-src` with that site's address |
| `headScripts` | Whatever your own scripts need |

Keep `'self'` in each one. For diagrams, that makes:

```text
script-src 'self' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline'
```

:::tip No diagrams?
Set `mermaidUrl` to `""`. Diagrams then show as text, and you can keep the strict policy.
:::

## If something doesn't work

Open the browser's console (F12). It names each file the policy refused, and the part of the policy to change.

- **Colours or layout from your own HTML are missing:** move `style="…"` out of your guides and into your `customCss`.
- **[One HTML file](../get-started/one-file.md):** `docly.js` adds its styles to the page, so it needs `style-src 'unsafe-inline'`.
