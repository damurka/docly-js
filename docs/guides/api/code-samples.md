---
title: Code samples
description: Choose the languages and add samples for your own SDK.
order: 3
---

Docly writes a sample for every operation in cURL, C#, JavaScript, Python, Go, Java, PHP and Ruby. Choose which ones to show, and their order:

:::tabs
@tab JavaScript
```js
docly({ spec: "/openapi.json", languages: ["curl", "python", "javascript"] });
```
@tab C#
```csharp
app.MapDocly("/docs", o => o.WithLanguages("curl", "python", "javascript"));
```
:::

The names are `curl`, `csharp`, `javascript`, `python`, `go`, `java`, `php` and `ruby`.

The reader's language is part of the address, such as `?lang=python`, so they can share a link to it.

## Realistic values

Samples use the `example` values in your OpenAPI document. Without one, Docly picks a value that suits the field's name.

## Your own SDK

Add `x-codeSamples` to an operation:

```yaml
paths:
  /customers:
    get:
      x-codeSamples:
        - lang: JavaScript
          label: Acme Node SDK
          source: |
            const customers = await acme.customers.list({ limit: 10 });
```

Your sample is shown first, and readers can switch to the plain HTTP one. You can use a language Docly doesn't generate, such as Swift.
