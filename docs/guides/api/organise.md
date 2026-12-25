---
title: Organise the reference
description: Split the introduction, group resources and place objects.
icon: folder
order: 1
---

Docly already sorts your API by its tags, so a small one may need nothing here.

| When | Do this |
|---|---|
| Your introduction is long | [Split it into topics](#split-the-introduction-into-topics) |
| The sidebar has too many resources to scan | [Group them](#group-the-resources) |
| Readers ask what an object looks like | [Show it first](#show-a-resources-object-first) |

Add these settings to your OpenAPI document. They work the same in npm and .NET.

## Split the introduction into topics

Each `##` heading in `info.description` gets its own address and sidebar link:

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

Code blocks move to the right-hand column. See it live: [Authentication](/example/authentication/).

### List an object's attributes

Name the object in an `attributes` block:

```markdown
:::attributes Error
:::
```

See it live: [Errors](/example/errors/).

## Group the resources

Put tags in sidebar sections with `x-tagGroups`:

:::result
```yaml title="openapi.yaml"
x-tagGroups:
  - name: Catalogue
    tags: [Books]
  - name: Selling
    tags: [Orders]
```
@result
![A sidebar with the sections Catalogue and Selling](/images/groups-light.webp#light)
![A sidebar with the sections Catalogue and Selling](/images/groups-dark.webp#dark)
:::

Tags in no group appear under "Resources". See it live in the [example's sidebar](/example/).

## Show a resource's object first

Name the object on its tag with `x-docly-object`:

```yaml
tags:
  - name: Customers
    x-docly-object: Customer
```

It's shown at the top of the resource. See it live: [the Book object](/example/books/object/).

## Describe what an operation returns

When no object describes the answer, say it with `x-docly-returns`:

```yaml
responses:
  "204":
    description: Deleted
    x-docly-returns: Returns nothing if the customer was deleted.
```

See it live: [Delete a book](/example/books/delete-a-book/).

## Change how answers look

| JavaScript | C# | Shows |
|---|---|---|
| `responses: "returns"` | `WithReturnsSection()` | A "Returns" section for the success answer |
| `responseObjects: "inline"` | `WithResponseObjectsInline()` | An object's attributes under the response, instead of a link, on large APIs |

## Add settings from .NET

Change the generated document with a transformer:

```csharp
builder.Services.AddOpenApi(o => o.AddDocumentTransformer((doc, _, _) =>
{
    doc.Info.Description = "Welcome.\n\n## Authentication\n\nSend your key as a bearer token.";
    return Task.CompletedTask;
}));
```
