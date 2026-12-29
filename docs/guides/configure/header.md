---
title: Header and links
description: Add buttons, a Help menu and account links.
icon: link
order: 4
---

Add your own links to the header and the Help menu.

![A header with an icon link to GitHub, a “Get an API key” button and links to sign in](/images/header-light.webp#light)
![A header with an icon link to GitHub, a “Get an API key” button and links to sign in](/images/header-dark.webp#dark)

:::tabs
@tab JavaScript
```js
docly({
  headerLinks: [
    { text: "Dashboard", url: "https://dashboard.acme.dev" },
    { text: "GitHub", url: "https://github.com/acme/api", icon: "github" },
    { text: "Get an API key", url: "https://acme.dev/signup", primary: true },
  ],
  helpLinks: [{ text: "Status", url: "https://status.acme.dev" }],
  signInUrl: "/login",
  signUpUrl: "/register",
});
```
@tab C#
```csharp
app.MapDocly("/docs", o => o
    .AddHeaderLink("Dashboard", "https://dashboard.acme.dev")
    .AddHeaderLink("GitHub", "https://github.com/acme/api", icon: "github")
    .AddHeaderLink("Get an API key", "https://acme.dev/signup", primary: true)
    .AddHelpLink("Status", "https://status.acme.dev")
    .WithSignIn("/login", "/register"));
```
:::

## Where each link goes

| Link | Shown |
|---|---|
| Header link | On the right of the header |
| With `icon` | As the [icon](../writing/icons.md) alone, like :icon[github] at the top of this page |
| With `primary` | As a filled button |
| Help link | In the Help menu, and at the bottom of each page |
| Sign in and sign up | In the header, until [personalisation](personalisation.md) returns a reader |

## A version beside the name

:::tabs
@tab JavaScript
```js
docly({ title: "Acme", versionLabel: "2.1" });
```
@tab C#
```csharp
app.MapDocly("/docs", o => o.VersionLabel = "2.1");
```
:::

A version still being worked on, such as `1.2.0.9000` or `2.0-beta`, is amber.

R packages show the version in their `DESCRIPTION`. Your own text replaces it, and `false` removes it.

## A line in the footer

Use it for a copyright notice, your terms or a license:

:::tabs
@tab JavaScript
```js
docly({
  footerText: "© 2026 Acme · [Terms](about/terms.md)",
});
```
@tab C#
```csharp
app.MapDocly("/docs", o => o.FooterText = "© 2026 Acme · [Terms](about/terms.md)");
```
:::

It's Markdown, and it's on every page. To link to a guide, write its path in your guides folder.

R packages get a line with their authors, license and citation. Your own text replaces it, and `false` removes it.

## On small screens

Up to 1,020 pixels wide, the header has a menu button with the page's name.

- **The menu** opens over the page. It has the search box, and one level of the site at a time.
- **Your links** are in the menu. Up to three icons stay in the header.
- **On this page** is a button that follows the reader down the page.

## Links in several languages

Give the link a name in each language, and write `{locale}` where the reader's language goes in the address:

:::tabs
@tab JavaScript
```js
docly({
  locales: ["en", "fr"],
  headerLinks: [{ text: { en: "Download", fr: "Télécharger" }, url: "/{locale}/download" }],
});
```
@tab C#
```csharp
app.MapDocly("/docs", o => o
    .AddLocale("en")
    .AddLocale("fr")
    .AddHeaderLink("Download", "/{locale}/download", translations: new() { ["fr"] = "Télécharger" }));
```
@tab appsettings.json
```json
{ "Text": "Download", "Url": "/{locale}/download", "Translations": { "fr": "Télécharger" } }
```
:::

In C#, the first text is for the site's first language, and for any language without a translation.
