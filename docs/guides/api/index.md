---
title: Document an API
tab: API reference
description: What Docly builds from an OpenAPI document.
icon: plug
order: 2
---

Give Docly an OpenAPI document in JSON or YAML. You get a complete reference, with an address for every part of it.

:::buttons
- [See the example](/example/)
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

## What you get

| Address | Page |
|---|---|
| `/docs` | Introduction |
| `/docs/customers` | A resource, from a tag |
| `/docs/customers/create-a-customer` | An operation, from its summary |
| `/docs/schemas/customer` | An object |
| `/docs/changelog` | The changelog |
| `/docs/v2/…` | The same pages for a second version |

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
