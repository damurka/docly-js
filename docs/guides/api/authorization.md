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
In the reader's browser tab. They're gone when the reader closes it. They never go to Docly, and [you can keep them longer](#make-testing-easier).
:::

## Describe how readers sign in

Add the scheme to your OpenAPI document, then say that your operations need it:

:::tabs
@tab OpenAPI
```yaml title="openapi.yaml"
components:
  securitySchemes:
    Bearer:
      type: http
      scheme: bearer
security:
  - Bearer: []
```
@tab .NET 10
```csharp title="Program.cs"
using Microsoft.OpenApi;

builder.Services.AddOpenApi(o => o.AddDocumentTransformer((doc, _, _) =>
{
    doc.Components ??= new();
    doc.Components.SecuritySchemes ??= new Dictionary<string, IOpenApiSecurityScheme>();
    doc.Components.SecuritySchemes["Bearer"] = new OpenApiSecurityScheme
    {
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
    };
    return Task.CompletedTask;
}));
```
:::

.NET doesn't add your sign-in to the document by itself, so it needs this code.

For a key in a header, use this instead:

```yaml title="openapi.yaml"
components:
  securitySchemes:
    ApiKey:
      type: apiKey
      in: header
      name: X-Api-Key
```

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

The browser calls the token endpoint, so it must allow requests from the docs with CORS. If it can't, [send requests through your app](try-it.md#send-requests-through-your-app).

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

## Make testing easier

:::tabs
@tab JavaScript
```js
docly({
  spec: "/openapi.json",
  auth: {
    preferred: "Bearer",
    remember: true,
    values: { Bearer: "test-key" },
  },
});
```
@tab ASP.NET Core
```json title="appsettings.Development.json"
{
  "Docly": {
    "Auth": {
      "Preferred": "Bearer",
      "Remember": true,
      "Values": { "Bearer": "test-key" }
    }
  }
}
```
To read it, [add `AddDocly()`](../configure/options-dotnet.md#keep-the-settings-in-a-json-file) in `Program.cs`.
:::

`Bearer` is the scheme's name in your OpenAPI document.

| Setting | What it does |
|---|---|
| `preferred` | Which scheme samples and requests use, when an operation accepts several |
| `remember` | Keeps what readers enter in their browser until they clear it |
| `values` | Fills in a key for you, so you don't enter it after every restart |

:::warning Test keys are for your own computer
Every reader could see them, so Docly uses `values` in development only. Anywhere else it leaves them out, and the log says so.
:::

| Your docs run with | It's development when |
|---|---|
| `docly dev`, Next.js in `next dev` | Always |
| Express, or any other Node.js server | `NODE_ENV` is `development` |
| ASP.NET Core | The environment is `Development`, as it is with `dotnet run` |

## Good to know

- **PKCE** is on by default. Set `usePkce` to `false` only if your provider doesn't support it.
- **To fill in a reader's own key**, see [Personalisation](../configure/personalisation.md).
