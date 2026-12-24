---
title: Write guides
tab: Writing
description: Add Markdown pages to your documentation.
icon: pencil
order: 3
---

Guides are Markdown files in a folder. The folders become your site's navigation.

:::steps
### Create the files

```
guides/
  index.md                 the home page
  get-started/             a tab
    index.md               its first page
    install.md             a page in the sidebar
    advanced/              a heading in the sidebar
      index.md
      caching.md
```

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
| `description` | Shown in search engines and `llms.txt` |
| `icon` | An [icon](icons.md) for the sidebar and cards |
| `order` | The page's place in the sidebar |
| `sidebar_label` | A shorter name for the sidebar |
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
| `glossary` | `true` makes it the [glossary](components.md#glossary) |
| `skill` | Publishes it as an [agent skill](../configure/ai-tools.md#publish-skills) |

## Next

:::cards
- [Markdown features](markdown.md): Callouts, steps, tabs, cards and diagrams.
- [More page features](components.md): Glossary, walkthroughs and banners.
- [Icons](icons.md): Every icon you can use.
- [Languages](languages.md): Translate your guides.
- [Changelog](changelog.md): Tell readers what changed.
- [PDF book](book.md): Every guide in one file.
:::
