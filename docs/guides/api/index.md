---
title: Document an API
tab: API reference
description: What Docly builds from an OpenAPI document.
icon: plug
order: 2
---

:::hero A complete reference from one file
Give Docly an OpenAPI document in JSON or YAML. Every operation, object and webhook gets its own address.

[See the live example](/example/)

![The Books page of an API reference](/images/reference-light.png#light)
![The Books page of an API reference](/images/reference-dark.png#dark)
:::

:::note What is an OpenAPI document?
A JSON or YAML file that lists what an API can do: its addresses, what they take and what they return. It follows the [OpenAPI standard](https://www.openapis.org), and many API frameworks can write it for you.
:::

## Tell Docly where the document is

:::tabs
@tab Command line
```bash
npx docly build --spec openapi.yaml
```
@tab JavaScript
```js
docly({ spec: "/openapi.json" });                 // a URL
docly({ spec: openapiObject });                   // an object
docly({ spec: async () => loadTheDocument() });   // a function
```
@tab C#
```csharp
app.MapDocly("/docs", o => o.WithOpenApiRoutePattern("/openapi/{documentName}.json"));
```
:::

## A document for each reader

Use a function that takes the request. Docly calls it for every page, and never shows one reader's document to another:

:::tabs
@tab JavaScript
```js
docly({
  spec: async (request) => {
    const user = await userOf(request);
    return user?.isPartner ? partnerApi : publicApi;
  },
});
```
@tab C#
```csharp
app.MapDocly("/docs", o => o.WithSpecProvider(async (context, name) =>
    await File.ReadAllTextAsync(context.User.IsInRole("Partner") ? "partner.json" : "public.json")));
```
:::

If your function is slow, keep its answer yourself. In JavaScript, a function that takes nothing, such as `async () => loadTheDocument()`, is called once a minute for each reader.

## What you get

| Address | Page |
|---|---|
| `/docs` | Introduction |
| `/docs/customers` | A resource, from a tag |
| `/docs/customers/create-a-customer` | An operation, from its summary |
| `/docs/schemas/customer` | An object |
| `/docs/webhooks/order-shipped` | A webhook |
| `/docs/changelog` | The changelog |
| `/docs/v2/…` | The same pages for a second version |

## Describe your webhooks

Put the requests your API sends under `webhooks`, as OpenAPI 3.1 does:

:::result
```yaml title="openapi.yaml"
webhooks:
  order.shipped:
    post:
      summary: Order shipped
      description: Sent when an order leaves the shop.
      requestBody:
        content:
          application/json:
            schema:
              $ref: "#/components/schemas/OrderEvent"
      responses:
        "200":
          description: You have the event.
```
@result
![A webhook’s page: its headers, payload and an example](/images/webhook-light.webp#light)
![A webhook’s page: its headers, payload and an example](/images/webhook-dark.webp#dark)
:::

- **In an older OpenAPI version**, use `x-webhooks`.
- **To link to one from a guide**, write its name: `[Order shipped](api:order.shipped)`.

See it live: [Order shipped](/example/webhooks/order-shipped/).

## Show what your API sends later

When a request makes your API call the reader's own address afterwards, describe that under `callbacks`:

```yaml title="openapi.yaml"
paths:
  /payments:
    post:
      callbacks:
        paymentDone:
          "{$request.body#/callbackUrl}":
            post:
              summary: Payment done
              requestBody:
                content:
                  application/json:
                    schema:
                      $ref: "#/components/schemas/Payment"
```

The request's page then has a **Callbacks** part, with what gets sent.

## Leave fields out of samples

| In your schema | Docly leaves the field out of |
|---|---|
| `readOnly: true`, such as an `id` the server makes | The request, its sample and Try it |
| `writeOnly: true`, such as a password | The answer and its example |

## Show several versions

:::tabs
@tab JavaScript
```js
docly({
  documents: [
    { name: "v1", spec: "/openapi/v1.json" },
    { name: "v2", spec: "/openapi/v2.json" },
  ],
});
```
@tab C#
```csharp
app.MapDocly("/docs", o => o.WithDocuments("v1", "v2"));
```
:::

- The first version is the default.
- Readers get a version picker.
- The [changelog](../writing/changelog.md) lists what changed between versions.

## Large APIs

| Size | Layout |
|---|---|
| Up to 150 operations | One long page |
| More than 150 | A page for each resource |

To choose for yourself, set `splitPages` to `true` or `false`.

## Next

:::cards
- [Organise the reference](organise.md): Topics, groups and objects.
- [Try-it console](try-it.md): Let readers send requests.
- [Code samples](code-samples.md): Languages and your own SDK.
- [Authorization](authorization.md): API keys, OAuth 2 and OpenID Connect.
:::
