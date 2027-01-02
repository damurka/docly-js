---
title: Blog
description: Publish news and releases beside your docs, with an RSS feed.
icon: pencil
order: 5.5
---

A blog is a folder of guides whose first page says `layout: blog`.

:::steps
### Make the folder

```markdown title="guides/blog/index.md"
---
title: News
description: What we made, and why.
layout: blog
---
```

### Write a post

```markdown title="guides/blog/version-2.md"
---
title: Version 2 is here
date: 2026-12-24
author: Ann Lee
description: A faster installer, and a new look.
image: /images/version-2.png
---

Your text …
```
:::

The first page lists your posts, the newest first. `author`, `description` and `image` are optional. Without a description, Docly shows the post's first sentence.

## The feed

Each blog has an RSS feed at its address with `/feed.xml` after it, such as `/blog/feed.xml`. Feed readers find it by themselves. Set [`siteUrl`](../configure/hosting.md#set-the-public-address) so the links in it are complete.

## Good to know

- **A draft:** add `hidden: true`. It isn't listed, but anyone with the address can open it.
- **Several authors:** `author: [Ann Lee, Ben Otieno]`.
- **Another name:** call the folder what you like. It becomes the address.
