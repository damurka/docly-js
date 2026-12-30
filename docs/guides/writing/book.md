---
title: PDF book
description: Print all your guides as one document.
icon: book
order: 6
---

Join all your guides into one PDF to print or read offline.

:::facts
- :icon[book] **A cover and contents** With a chapter for each section.
- :icon[flag] **Bookmarks** Your PDF reader lists the chapters beside the pages.
- :icon[file] **Page numbers** Links to other guides say which page to turn to.
- :icon[list] **Appendices** For the glossary and other long lists.
:::

Set `book` in your config file, then [build the site](../get-started/static-site.md):

```json title="docly.config.json"
{ "title": "Handbook", "guides": "guides", "spec": false, "book": true }
```

:::note Using ASP.NET Core?
[Put the book in `appsettings.json`](#make-the-book-for-a-net-site) instead.
:::

You get two more files:

- `docs.pdf`
- `book.html`, the same book as a web page

## What the PDF needs

- Node.js 22 or later
- Chrome or Edge

:::note Browser not found?
Set `DOCLY_CHROME` to its path. Without a browser, you still get `book.html`.
:::

## Change the book

Pass an object instead of `true`:

```json title="docly.config.json"
{ "book": { "file": "handbook.pdf", "exclude": ["archive"], "introduction": true } }
```

| Setting | What it does |
|---|---|
| `file` | The PDF's name. The default is `docs.pdf` |
| `exclude` | Sections or pages to leave out |
| `order` | Sections in the order you want. The others follow |
| `appendix` | Pages to put in an appendix at the end |
| `move` | Puts a page in another section: `{ "get-started/faq": "reference" }` |
| `introduction` | `true` makes the home page the first chapter |
| `pageSize` | `A4`, `Letter` or `Legal`. The default is `A4` |
| `accentColor` | The colour of chapter numbers, notes and the cover. The default is your site's [`accentColor`](../configure/themes.md), or green |

- **Name a section** by its folder, such as `get-started`.
- **Name a page** by its address, such as `get-started/install`.

For a book on US paper, in your own colour:

```json title="docly.config.json"
{ "book": { "pageSize": "Letter", "accentColor": "#1f3fd6" } }
```

## Make the book for a .NET site

The running app can't make the PDF, but the npm command can, from the settings your app already has.

:::steps
### Add the book to your settings

```json title="appsettings.json"
{
  "Docly": {
    "Title": "Handbook",
    "GuidesOnly": true,
    "Book": { "File": "handbook.pdf", "PageSize": "Letter" }
  }
}
```

The names are the ones above, with a capital letter. For a book with the usual settings, write `"Book": {}`.

### Make it

```bash
npx @damurka/docly build --config appsettings.json --out book
```

### Give it to your readers

Copy `book/handbook.pdf` to `content/public`. It's then at `/handbook.pdf`, below your docs.
:::

- **In several languages:** each has a PDF of its own, such as `book/fr/handbook.pdf`. Copy each to the same place in `content/public`.
- **Settings in `Program.cs`:** the command can't see what you set in `MapDocly`. Put what the book needs in the file.
- **On each release:** run the command before `dotnet publish`, so the PDF always matches your guides.

:::tip Only need one page?
Readers can use **Download PDF** on any guide.
:::
