What changed in `@damurka/docly` (npm) and `Docly.AspNetCore` (NuGet).

## 0.4.2 (24 December 2026)

- On phones, the theme switch and the header's links are in the menu
- The home page and landing pages have a menu on phones too
- The search box is in the middle of the header at every width
- Darker small text, so that every colour theme is easier to read
- Works better with a keyboard: a "Skip to content" link, arrow keys for tabs, and dialogs that keep the focus and give it back
- `docly build` stops at an unknown option, a missing value or a missing guides folder, and says which
- Fixed: the menu button on phones closed the menu as soon as it opened
- Fixed: on phones, the API reference's header ran off the screen
- Fixed: pressing Enter on the search box's Close button opened a page
- Fixed: long code in text made some pages scroll sideways on small phones

## 0.4.1 (24 December 2026)

- [Icons](/writing/icons) for the sidebar, cards, text and header links
- New blocks: `example`, `result`, `facts` and `details`, and GitHub's `> [!TIP]` callouts
- Links to the previous and next guide. Turn them off with `pageLinks: false`
- The browser tab shows your logo, or `faviconUrl`
- `customCss` can name a file in a config file, and `--display` sets a typeface for headings
- Pictures for one theme only, with `#light` or `#dark` after their address
- New looks for cards, callouts and home page banners, and easier to read links in the dark theme
- Fixed: rebuilding into the same folder kept the old copy of a changed picture
- Fixed: on phones, the search box covered the theme switch
- Fixed: narrow tables split names in the middle of a word

## 0.4.0 (24 December 2026)

- Build a site from an [R package](/get-started/r-packages) with `--r-package` (npm)
- R code is highlighted
- A "Powered by Docly" link at the end of each page
- Fixed: code and images inside links weren't shown
- Fixed: the npm package couldn't be imported, and the `docly` command was missing
- Fixed: the npm package's types needed Node's own type definitions

## 0.3.0 (13 December 2026)

- Add [analytics](/configure/analytics) with `analytics` in JavaScript or `WithAnalytics` in .NET
- Add your own HTML to `<head>` with `headScripts` or `WithHeadScripts`

## 0.2.1 to 0.2.7 (11 and 12 December 2026)

- The licence changed from MIT to the [Elastic License 2.0](/get-started/license)

## 0.2.0 (11 December 2026)

- First release
