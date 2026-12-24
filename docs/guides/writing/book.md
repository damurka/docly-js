---
title: PDF book
description: Print all your guides as one document.
order: 5
---

The [command line](../get-started/static-site.md) can join the guides into one book, with a cover, contents, page numbers and cross-references.

```json
{ "title": "Handbook", "guides": "guides", "spec": false, "book": true }
```

It writes `book.html` and `docs.pdf` next to the site. Printing the PDF needs Node.js 22 or later, and Chrome or Edge. If Docly can't find the browser, set `DOCLY_CHROME` to its path. Without one, you still get `book.html`.

To change the book, pass an object:

| Setting | Does |
|---|---|
| `file` | The PDF's name. The default is `docs.pdf` |
| `exclude` | A list of sections or pages to leave out |
| `order` | A list of sections in the order you want. The others follow |
| `appendix` | A list of pages to put in an appendix at the end |
| `move` | Puts a page in another section: `{ "get-started/faq": "reference" }` |
| `introduction` | `true` makes the home page the first chapter |

Name a section by its folder, such as `get-started`, and a page by its address, such as `get-started/install`.

This is separate from the **Download PDF** button on each guide, which prints that page.
