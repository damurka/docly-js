---
title: Authorization
description: Let readers sign in or enter a key to try requests.
order: 4
---

If your OpenAPI document has `securitySchemes`, readers get an **Authorize** button.

- **Bearer, basic and API key:** the reader types a value.
- **OAuth 2 and OpenID Connect:** the reader signs in through a popup.

Credentials stay in the browser tab's memory and are cleared when the page reloads.

## Set up OAuth

:::steps
### Register the redirect address
Add `https://<your-host>/docs/oauth2-redirect` to your identity provider. Change `/docs` if your docs are somewhere else.

### Allow the docs to get tokens
The browser calls the token endpoint, so it must allow CORS from the docs.

### Set the client ID and scopes

:::

:::tabs
@tab JavaScript
```js
docly({
  spec: "/openapi.json",
  oauth: {
    clientId: "docs-client",
    scopes: ["customers:read"],
    additionalQueryParameters: { audience: "https://api.acme.dev" },
  },
});
```
@tab C#
```csharp
app.MapDocly("/docs", o =>
{
    o.WithOAuth("docs-client", "customers:read");
    o.OAuth.AdditionalQueryParameters["audience"] = "https://api.acme.dev";
});
```
:::

PKCE is on by default. Set `usePkce` to `false` only if your provider doesn't support it.

:::warning
Never put a client secret in these options. Everything in them is sent to the browser.
:::

.NET doesn't add security schemes to the OpenAPI document by itself. Add them with a document transformer.

To fill in a signed-in reader's own key, see [Personalisation](../configure/personalisation.md).
