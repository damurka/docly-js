---
title: Header and links
description: Add buttons, a Help menu and account links.
order: 4
---

:::tabs
@tab JavaScript
```js
docly({
  headerLinks: [
    { text: "Dashboard", url: "https://dashboard.acme.dev" },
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
    .AddHeaderLink("Get an API key", "https://acme.dev/signup", primary: true)
    .AddHelpLink("Status", "https://status.acme.dev")
    .WithSignIn("/login", "/register"));
```
:::

- **Header links** are buttons on the right. On narrow screens only the `primary` ones stay, and phones show none.
- **Help links** are in the Help menu on guide pages, and at the bottom of each page.
- **Account links** hide once [personalisation](personalisation.md) returns a reader.

In JavaScript, the text can depend on the language: `{ "en": "Download", "fr": "Télécharger" }`. In both packages, `{locale}` in an address becomes the reader's language.
