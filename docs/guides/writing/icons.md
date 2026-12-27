---
title: Icons
description: Every icon you can use, and where.
icon: star
order: 3
---

Use icons in the sidebar, on cards, in text and in the header.

## On a guide

Name the icon at the top of the page:

```markdown
---
title: Get started
icon: rocket
---
```

It's shown in the sidebar, and on every card that links to the guide.

## In text and cards

Write `:icon[name]`:

:::example
Press :icon[play] to run the sample, or :icon[download] to save it.

:::cards
- :icon[rocket] [Launch](../get-started/index.md): Your first site in a minute.
- :icon[palette] [Design](../configure/themes.md): Colours, logo and styles.
:::
:::

## In the header

Give a [header link](../configure/header.md) an icon, and only the icon is shown:

```json title="docly.config.json"
{ "headerLinks": [{ "text": "GitHub", "url": "https://github.com/acme/api", "icon": "github" }] }
```

See it live at the top of this page.

## All icons

| | | | |
|---|---|---|---|
| :icon[alert] `alert` | :icon[bell] `bell` | :icon[bolt] `bolt` | :icon[book] `book` |
| :icon[box] `box` | :icon[branch] `branch` | :icon[calendar] `calendar` | :icon[card] `card` |
| :icon[chart] `chart` | :icon[chat] `chat` | :icon[check] `check` | :icon[clock] `clock` |
| :icon[cloud] `cloud` | :icon[code] `code` | :icon[compass] `compass` | :icon[cran] `cran` |
| :icon[database] `database` | :icon[download] `download` | :icon[file] `file` | :icon[flag] `flag` |
| :icon[folder] `folder` | :icon[github] `github` | :icon[globe] `globe` | :icon[grid] `grid` |
| :icon[heart] `heart` | :icon[help] `help` | :icon[history] `history` | :icon[home] `home` |
| :icon[image] `image` | :icon[info] `info` | :icon[key] `key` | :icon[language] `language` |
| :icon[layers] `layers` | :icon[layout] `layout` | :icon[lightbulb] `lightbulb` | :icon[link] `link` |
| :icon[list] `list` | :icon[lock] `lock` | :icon[mail] `mail` | :icon[map] `map` |
| :icon[npm] `npm` | :icon[nuget] `nuget` | :icon[package] `package` | :icon[palette] `palette` |
| :icon[pencil] `pencil` | :icon[play] `play` | :icon[plug] `plug` | :icon[refresh] `refresh` |
| :icon[rocket] `rocket` | :icon[search] `search` | :icon[server] `server` | :icon[shield] `shield` |
| :icon[sliders] `sliders` | :icon[sparkle] `sparkle` | :icon[star] `star` | :icon[terminal] `terminal` |
| :icon[thumbsup] `thumbsup` | :icon[upload] `upload` | :icon[user] `user` | :icon[users] `users` |

:::note GitHub, npm, NuGet and CRAN
These marks belong to their owners. Use them only for links to those sites.
:::
