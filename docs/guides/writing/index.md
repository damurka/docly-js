---
title: Write guides
tab: Writing
description: Add Markdown pages to your documentation.
order: 3
---

Set `guides` (`WithGuides` in .NET) to a folder of Markdown files. The folders become the site's navigation:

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

## Front matter

Every setting is optional.

```markdown
---
title: Install the SDK
description: Add the client library to your project.
order: 2
---
```

| Setting | Does |
|---|---|
| `title` | The page's title. Without it, Docly uses the first heading |
| `description` | Shown in search engines and in `llms.txt` |
| `order` | Position in the sidebar, or of the tab in a folder's `index.md` |
| `sidebar_label` | A shorter name for the sidebar |
| `tab` | The folder's tab label, in its `index.md`. `false` gives it no tab |
| `group` | The folder's sidebar heading, in its `index.md` |
| `layout` | `wide` uses the full width. `landing` also hides the sidebar |
| `toc` | `true` or `false` shows or hides "On this page" |
| `hidden` | `true` builds the page without listing it |
| `glossary` | `true` makes the page the [glossary](components.md#glossary) |
| `skill` | Publishes the page as an [agent skill](../configure/ai-tools.md#publish-skills) |
| `related` | A list of guides or links for "See also" |

## Next

- [Markdown features](markdown.md)
- [More page features](components.md): glossary, walkthroughs and banners
- [Languages](languages.md)
- [Changelog](changelog.md)
- [PDF book](book.md)
