---
title: Personalisation
description: Fill in a signed-in reader's own name, keys and values.
icon: user
order: 6
---

Show signed-in readers their own test key in the code samples and the try-it console. They can copy a sample and run it as it is.

:::note You need your own accounts
Docly has no sign-in of its own. It asks your app who the reader is, so use this when your docs share a sign-in with your product.
:::

![A code sample that already has the reader’s own test key](/images/signed-in-light.webp#light)
![A code sample that already has the reader’s own test key](/images/signed-in-dark.webp#dark)

## Return the reader's details

Return nothing for readers who aren't signed in. `findReader` and `FindTestKey` stand for your own code. For example, `findReader` could read the session cookie from `request.headers` and look up the account.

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

:::warning Return test keys only
Anyone using the reader's browser can see them.
:::

## What you can return

| Field | Used for |
|---|---|
| `user` | The name in the header: `name`, or `email` if there is no name |
| `auth` | Keys, by the name of the security scheme in your OpenAPI document |
| `values` | Example parameter values, by name |
| `showInSamples` | `false` keeps placeholders in the code samples |

All of them are optional, and other fields are ignored.

## On a static site

A static site has no server code, so give the address of your own endpoint:

- **JavaScript or a config file:** set `personalize` to the address.
- **.NET:** set `PersonalizeEndpoint`.

It returns the same fields, as JSON:

```json
{
  "user": { "name": "Amina" },
  "auth": { "Bearer": "sk_test_123" },
  "values": { "customer_id": "cus_123" }
}
```

- **Not signed in:** return status 204 or 401. The page then keeps its "Sign in" link.
- **Cookies** are only sent to an endpoint on the same site as the docs.

## Privacy

- The details are requested after the page loads, and never cached.
- The pages themselves are the same for everyone.
