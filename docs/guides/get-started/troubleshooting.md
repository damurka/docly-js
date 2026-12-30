---
title: Troubleshooting
description: What to check when something doesn't look right.
icon: help
order: 9
---

Find what you see, then try the fix.

:::tip Start with the build
`docly build` prints a note for most mistakes, such as a missing file or a link that leads nowhere. Add `--strict` to stop when a link is wrong.
:::

## A setting does nothing

Look for a line like this, from `docly build` or in your server's log:

```text
there is no setting called "accentColour". Did you mean "accentColor"?
```

No such line? You may have an older version. [Update Docly](updating.md).

## The command doesn't run

| You see | What to do |
|---|---|
| `404 Not Found` for `docly`, from npm | Install Docly first, or use its full name: `npx @damurka/docly build` |
| `there is nothing to make docs from` | Run the command in the folder with your files, or name them with `--spec` or `--guides` |
| `spec file not found` | Check the path. In a config file, paths start from that file |

## The site has no styles, or every link is a 404

**You opened the files from your disk.** Pages need a web server:

```bash
npx serve dist
```

**The site isn't at the root of its address.** For `https://acme.github.io/my-repo/`, build it with that path:

```bash
npx docly build --config docs/docly.config.json --base /my-repo
```

**You use Git Bash on Windows.** It changes `/my-repo` into `C:/Program Files/Git/my-repo`. Leave out the first `/`, or use PowerShell:

```bash
npx docly build --config docs/docly.config.json --base my-repo
```

## The API reference is empty

The page says "Couldn't load the OpenAPI document" when it can't get the file.

If your server's log says a host "isn't in allowedHosts", [add it](../configure/hosting.md#allow-only-your-own-hosts).

- **Only guides, and no API?** Say so: `spec: false` in JavaScript, or `GuidesOnly` in .NET. Your guides then move from `/guides` to the top of the docs.
- **Express, Next.js or Fetch:** the reason is in the server's log, on a line that starts with `docly:`. Readers don't see it.
- **Static site:** use a file on your computer, or a URL that opens in your browser. If the build says `couldn't fetch`, the address is wrong or needs a sign-in.
- **Node.js:** open the address in `spec`, such as `/openapi.json`. It should show your document.
- **ASP.NET Core:** nothing is logged. Open `/openapi/v1.json`. If it's a 404, call `app.MapOpenApi()`. Project templates often call it in development only, so it's missing in production.
- **Swashbuckle:** its address is different. Set [`WithOpenApiRoutePattern`](aspnet-core.md).

## One HTML file doesn't work

The browser's console (F12) says what's wrong, on a line that starts with `docly:`.

| You see | What to do |
|---|---|
| Your server's "not found" when you reload a page | [Send the page for every address](one-file.md#send-this-page-for-every-address-below-it) below `basePath` |
| Nothing at all, on some pages only | Start the script's address with `/` |
| "Couldn't load the Markdown" | Start the guide's address with `/`, and keep the file outside `basePath` |
| A guide isn't in the menu | Add its file to `guides` |

## "Request failed" in the try-it console

Your API isn't running, or it doesn't allow requests from the docs. [Turn on CORS](../api/try-it.md#allow-requests-from-the-docs), or [send requests through your app](../api/try-it.md#send-requests-through-your-app).

If the docs use `https`, the API must too. Browsers block the request otherwise.

## There's no Authorize button

Your OpenAPI document has no `securitySchemes`. [Add one](../api/authorization.md#describe-how-readers-sign-in).

## A picture is missing

1. Set `publicDir` (`PublicPath` in .NET) to the folder with your pictures.
2. Start the picture's address with `/`, from inside that folder. `public/images/a.png` is `/images/a.png`.
3. Check capital letters. `Logo.png` and `logo.png` are different files on most web servers.

## A guide is missing

| Check | Why |
|---|---|
| Does its name start with `_`? | It's a [partial](../writing/index.md#use-the-same-text-on-several-pages), not a page |
| Does it have `hidden: true`? | It has an address, but no link |
| Does your server's log say `There is no "docs"`? | The folder's name is wrong, or a .NET app [was published without it](aspnet-core.md#publish-your-guides-with-the-app) |

## My change doesn't show

- **Static site:** build it again, or use [`docly dev`](static-site.md#see-your-changes-as-you-write) while you write.
- **On a server:** wait a minute. Docly [reuses pages](../configure/hosting.md#update-the-docs) until then. On your own computer, reload the page.

## Something is missing from the build

| Missing | What it needs |
|---|---|
| `sitemap.xml` | [`siteUrl`](../configure/hosting.md#set-the-public-address) |
| The PDF book | [Node.js 22, and Chrome or Edge](../writing/book.md#what-the-pdf-needs) |
| "Last updated" dates, in GitHub Actions | [`fetch-depth: 0`](../configure/edit-links.md#last-updated) |

## Still stuck?

[Report it on GitHub](license.md#get-help). Include your version of Docly, the command or code you used, and what you see.
