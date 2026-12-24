---
title: Document an API
tab: API reference
description: What Docly builds from an OpenAPI document.
order: 2
---

Docly reads OpenAPI documents in JSON or YAML. Every operation, object and introduction topic gets its own address, title and description.

| Address | Page |
|---|---|
| `/docs` | Introduction |
| `/docs/customers` | A resource, from a tag |
| `/docs/customers/create-a-customer` | An operation, from its summary |
| `/docs/schemas/customer` | An object |
| `/docs/changelog` | The changelog |
| `/docs/v2/…` | The same pages for a second version |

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

## Show several versions

The first version is the default. The others get a prefix, a version picker and an automatic list of changes in the [changelog](../writing/changelog.md).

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

## Large APIs

Small APIs are one long page. Above 150 operations, each resource gets its own page. Set `splitPages` to `true` or `false` to choose.

## More

:::cards
- [Organise the reference](organise.md): Topics, groups and objects.
- [Try-it console](try-it.md): Let readers send requests.
- [Code samples](code-samples.md): Languages and your own SDK.
- [Authorization](authorization.md): API keys, OAuth 2 and OpenID Connect.
:::
