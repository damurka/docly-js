---
title: Code samples
description: Choose the languages and add samples for your own SDK.
icon: code
order: 3
---

Every operation gets samples in twelve languages, with no setup:

| Language | Name to use |
|---|---|
| cURL | `curl` |
| C# | `csharp` |
| JavaScript | `javascript` |
| Python | `python` |
| Go | `go` |
| Java | `java` |
| PHP | `php` |
| Ruby | `ruby` |
| Kotlin | `kotlin` |
| Swift | `swift` |
| Rust | `rust` |
| PowerShell | `powershell` |

## Choose the languages

List the ones you want, in order:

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

:::tip Link to a language
Add it to a page's address, such as `?lang=python`.
:::

## What the samples need

Most use only what comes with the language. These three need a package:

| Sample | Package |
|---|---|
| Python | `requests` |
| Kotlin | OkHttp |
| Rust | `reqwest`, with its `blocking` feature |

## Use realistic values

Add `example` values to your OpenAPI document, and the samples use them. Otherwise, Docly picks a value that suits the field's name.

## Show your own SDK

Add `x-codeSamples` to an operation:

```yaml title="openapi.yaml"
paths:
  /customers:
    get:
      x-codeSamples:
        - lang: JavaScript
          label: Acme Node SDK
          source: |
            const customers = await acme.customers.list({ limit: 10 });
```

![A code sample for List books, with menus for the language and the client](/images/sample-light.webp#light)
![A code sample for List books, with menus for the language and the client](/images/sample-dark.webp#dark)

- Your sample is shown first. Readers can switch to the plain HTTP one.
- You can use any language, such as Dart.

See it live: [List books](/example/books/list-books/).
