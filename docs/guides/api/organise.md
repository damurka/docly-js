---
title: Organise the reference
description: Split the introduction, group resources and place objects.
order: 1
---

These settings go in your OpenAPI document, so they work the same everywhere.

## Split the introduction into topics

Each `##` heading in `info.description` becomes a section with its own address and sidebar link. Code blocks in it move to the right-hand column.

```yaml
info:
  title: Acme API
  description: |
    Welcome to the Acme API.

    ## Authentication
    Send your key as a bearer token.

    ## Errors
    Failed requests return a `4xx` status.
```

To list an object's attributes in a topic, name it in an `attributes` block:

```markdown
:::attributes Error
:::
```

## Group the resources

`x-tagGroups` puts tags in sidebar sections. Tags in no group appear under "Resources".

```yaml
x-tagGroups:
  - name: Core resources
    tags: [Customers, Orders]
```

## Show a resource's object first

`x-docly-object` on a tag names the schema that the resource is about. It's shown at the top of the resource, at `/docs/customers/object`.

```yaml
tags:
  - name: Customers
    x-docly-object: Customer
```

## Describe what an operation returns

`x-docly-returns` on a response replaces its text, which helps when no object describes the answer:

```yaml
responses:
  "204":
    description: Deleted
    x-docly-returns: Returns nothing if the customer was deleted.
```

Two options change how answers look:

| JavaScript | C# | Shows |
|---|---|---|
| `responses: "returns"` | `WithReturnsSection()` | A "Returns" section for the success answer |
| `responseObjects: "inline"` | `WithResponseObjectsInline()` | An object's attributes under the response, instead of a link, on large APIs |

## Add extensions in .NET

```csharp
builder.Services.AddOpenApi(o => o.AddDocumentTransformer((doc, _, _) =>
{
    doc.Info.Description = "Welcome.\n\n## Authentication\n\nSend your key as a bearer token.";
    return Task.CompletedTask;
}));
```
