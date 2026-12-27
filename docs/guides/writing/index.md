---
title: Write guides
tab: Writing
description: Add Markdown pages to your documentation.
icon: pencil
order: 3
---

Guides are Markdown files in a folder. The folders become your site's navigation:

:::result
```text title="Your files"
guides/
  index.md
  get-started/
    index.md
    install.md
    orders.md
    advanced/
      index.md
      caching.md
```
@result
![A site with a “Get started” tab, and its pages in the sidebar](/images/sidebar-light.webp#light)
![A site with a “Get started” tab, and its pages in the sidebar](/images/sidebar-dark.webp#dark)
:::

:::steps
### Create the files

- **`index.md`** in the main folder is the home page.
- **A folder** is a tab, and its `index.md` is the tab's first page.
- **A file** in it is a page in the sidebar.
- **A folder in a folder** is a heading in the sidebar.

### Tell Docly where they are

:::tabs
@tab Command line
```bash
npx docly build --guides guides --spec openapi.yaml
```
@tab JavaScript
```js
docly({ spec: "/openapi.json", guides: "guides" });
```
@tab C#
```csharp
app.MapDocly("/docs", o => o.WithGuides("guides"));
```
:::
:::

## Page settings

Put settings between `---` lines at the top of a page. They're all optional.

```markdown
---
title: Install the SDK
description: Add the client library to your project.
order: 2
---
```

### For any page

| Setting | What it does |
|---|---|
| `title` | The page's title. Without it, Docly uses the first heading |
| `description` | A sentence under the title. It's also on cards, in search engines and in `llms.txt` |
| `icon` | An [icon](icons.md) for the sidebar and cards |
| `order` | The page's place in the sidebar |
| `author` | Who wrote it, under the title. For several people, use a list |
| `date` | When it was written, under the title, such as `2026-12-18` |
| `source`, `source_url` | The name and the address of the file it's about, under the title |
| `sidebar_label` | A shorter name for the sidebar |
| `updated` | The date it [last changed](../configure/edit-links.md#last-updated) |
| `edit` | `false` hides ["Edit this page"](../configure/edit-links.md#edit-this-page) |
| `redirect_from` | Its [old addresses](../configure/hosting.md#keep-old-addresses-working) |
| `image` | The [picture shown when it's shared](../configure/hosting.md#show-a-picture-when-a-page-is-shared) |
| `related` | Pages to list under [See also](components.md#see-also) |

### For a folder

Put these in the folder's `index.md`:

| Setting | What it does |
|---|---|
| `tab` | The name on the tab. `false` gives the folder no tab |
| `order` | The tab's place |
| `group` | The folder's heading in the sidebar |

### For special pages

| Setting | What it does |
|---|---|
| `layout` | `wide` uses the full width. `landing` also hides the sidebar |
| `toc` | `true` or `false` shows or hides "On this page" |
| `hidden` | `true` builds the page without listing it |
| `hideTitle` | `true` hides the title at the top of the page. Screen readers still read it |
| `glossary` | `true` makes it the [glossary](components.md#glossary) |
| `skill` | Publishes it as an [agent skill](../configure/ai-tools.md#publish-skills) |

## Use the same text on several pages

Write the text once in a file whose name starts with `_`. This is a partial: it isn't a page itself.

:::steps
### Write the text

```markdown title="guides/_test-keys.md"
:::tip
Use a [test key](get-started/keys.md) while you build.
:::
```

### Show it on a page

Put this on a line of its own:

```markdown
<!--@include: ./_test-keys.md-->
```
:::

- The path starts from the page's folder. Start it with `/` for the guides folder.
- Links in a partial start from the partial's folder, so they work on every page.
- Partials can include other partials.
- In a [translated](languages.md) site, a partial can be translated like a page.
- If a file is missing, `docly build` stops and says which. On a server, the line is left out.

A folder whose name starts with `_` holds only partials.

:::note To explain a word
Use the [glossary](components.md#glossary) instead.
:::

## Next

:::cards
- [Page templates](templates.md): Pages to copy and fill in.
- [Markdown features](markdown.md): Callouts, steps, tabs, cards and diagrams.
- [More page features](components.md): Glossary, walkthroughs and banners.
- [Icons](icons.md): Every icon you can use.
- [Languages](languages.md): Translate your guides.
- [Changelog](changelog.md): Tell readers what changed.
- [PDF book](book.md): Every guide in one file.
:::
