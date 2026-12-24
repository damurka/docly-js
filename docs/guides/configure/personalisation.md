---
title: Personalisation
description: Fill in a signed-in reader's own name, keys and values.
order: 6
---

When your app knows who is reading, Docly can put their test key in the code samples and the try-it console.

:::tabs
@tab JavaScript
```js
docly({
  spec: "/openapi.json",
  personalize: async (request) => {
    const reader = await findReader(request);
    if (!reader) return null;
    return {
      user: { name: reader.name },
      auth: { Bearer: reader.testKey },
      values: { customer_id: "cus_123" },
    };
  },
});
```
@tab C#
```csharp
app.MapDocly("/docs", o => o.WithPersonalization(context =>
    context.User.Identity?.IsAuthenticated == true
        ? new
        {
            user = new { name = context.User.Identity.Name },
            auth = new Dictionary<string, string> { ["Bearer"] = FindTestKey(context.User) },
            values = new { customer_id = "cus_123" },
        }
        : null));
```
:::

| Field | Used for |
|---|---|
| `user` | The name in the header |
| `auth` | Credentials, by the name of the security scheme in your OpenAPI document |
| `values` | Example parameter values, by name |
| `showInSamples` | `false` keeps placeholders in the code samples |

The page asks for these after it loads, and they are never cached. The pages themselves stay the same for everyone.

You can also pass the address of your own endpoint, as `personalize` in JavaScript or `PersonalizeEndpoint` in .NET. A static site needs this, because it has no server code.

:::warning
Return test keys only. Anyone using the reader's browser can see them.
:::
