---
title: Authorization
description: Let readers sign in or enter a key to try requests.
icon: key
order: 4
---

Readers get an **Authorize** button when your OpenAPI document has `securitySchemes`.

![The Authorize window, with a field for a bearer token](/images/authorize-light.webp#light)
![The Authorize window, with a field for a bearer token](/images/authorize-dark.webp#dark)

| Scheme | The reader |
|---|---|
| Bearer, basic or API key | Types a value |
| OAuth 2 or OpenID Connect | Signs in through a popup |

:::note Where credentials are kept
Only in the browser tab's memory. Reloading the page clears them.
:::

## Set up OAuth

```mermaid
sequenceDiagram
  participant R as Reader
  participant D as Your docs
  participant P as Identity provider
  R->>D: Chooses Authorize
  D->>P: Opens the sign-in popup
  R->>P: Signs in
  P-->>D: Gives a token
  D->>R: Requests now use the token
```

:::steps
### Register the redirect address

Add this to your identity provider. Change `/docs` if your docs are somewhere else.

```
https://<your-host>/docs/oauth2-redirect
```

### Allow the docs to get tokens

The browser calls the token endpoint, so it must allow requests from the docs with CORS.

### Set the client ID and scopes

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
:::

:::warning Never add a client secret
Everything in these options is sent to the browser.
:::

## Good to know

- **PKCE** is on by default. Set `usePkce` to `false` only if your provider doesn't support it.
- **In .NET**, security schemes aren't added to the OpenAPI document for you. Add them with a document transformer.
- **To fill in a reader's own key**, see [Personalisation](../configure/personalisation.md).
