What changed in `@damurka/docly` (npm) and `Docly.AspNetCore` (NuGet).

## 0.5.3 (unreleased)

**Security fixes.** Update soon if your docs are on a server: most of these are about servers. For sites made with `docly build`, see the one about hidden files.

- Fixed, npm: some wrong addresses could stop a server
- Fixed: with `spec` as an address on another site, readers' cookies and `Authorization` header were sent to that site. They now go to your own site only
- Fixed: a request with a false `Host` header could change the document other readers saw, when `spec` is a path such as `/openapi.json`. In .NET too, for a document Docly fetches or gets from an endpoint
- Fixed: a document from a `spec` function, or `SpecProvider` in .NET, could be shown to another reader. [When Docly calls it](/api#a-document-for-each-reader)
- Fixed, .NET: when Docly fetched the document, a cookie your site set in its answer was kept and sent with other readers' requests
- Fixed: a server could keep a copy of the document for every cookie it saw, with no limit. It keeps 100 values at most
- Fixed: readers saw why a document couldn't load, with its full address. The reason is now in the server's log only
- Fixed: hidden files in the folder of `publicDir` or `PublicPath`, such as `.env` and `.git`, were served, and copied into sites made with `docly build`. If you had any there, change the passwords and keys in them
- Fixed: a link in your settings or OpenAPI document with a space or a line break in front of `javascript:` was kept. The sign-in window has the same check now
- Fixed, .NET: a server kept pages that don't exist, for a minute each
- Browsers are told not to guess a file's type (`X-Content-Type-Options`)

Also in this version:

- Fixed: on Mac and Linux, `docly build` with a full path to the OpenAPI document made a site without its API pages
- Fixed, npm: a type file was missing from the package, so TypeScript could stop with an error in it
- Fixed: picking an earlier chat in Ask AI left the list open, with an error in the console
- Fixed: in the Markdown versions of pages, `[[term]]` had lost its definition from the glossary
- Fixed: with `askAiOwnModel`, sending a question reloaded the page instead of asking it
- On a site made with `docly build`, links to your own pages go straight to them. Before, web servers sent readers on from an address without `/` at the end
- An operation with no description has a better one for search engines: its name, method, path and API
- `og:url` and `og:site_name` are on every page when `siteUrl` is set, not only on those with a picture
- Fixed: guides with a file name in another script, such as `安装.md`, all had the same address, so only one was shown. Each keeps its own name now
- Fixed: a redirect to an address with letters such as `é` could give an error. In .NET, so could any such address
- Text such as `{{TITLE}}` in a page's title or description stays as you wrote it
- On a site made with `docly build`, canonical links and the sitemap give each page's final address, with `/` at the end. Before, search engines were sent to one that redirects
- With `allowHtml`, a page with no `description` had HTML tags in the one search engines get. A page's heading is no longer used as its description either
- With `spec` as an address on another site, the browser gets the document from your docs, so the address stays private
- [What Docly is, who makes it and why](/get-started/about), in the docs
- [Troubleshooting](/get-started/troubleshooting), and [how to publish on Netlify, Cloudflare Pages, Vercel and nginx](/get-started/static-site#put-it-online)
- A `nuget` [icon](/writing/icons), for links to a .NET package
- On small screens, the header keeps three icons, not two
- On small screens, "Copy for LLM" and "View as Markdown" are under each section's heading in the API reference. Before, they were at the end of its text

## 0.5.2 (25 December 2026)

- Fixed: switching between light and dark made the page's pictures disappear for a moment
- Fixed: on a site with no API, the search box offered to search "endpoints and schemas". It now says "Search the docs…"

## 0.5.1 (25 December 2026)

- [A new menu on phones and tablets](/configure/header#on-small-screens): it opens over the page, with the search box and one level of the site at a time. The header shows the page's name
- "On this page" is a button on smaller screens. Before, the list was missing there
- Every folder in the breadcrumbs is a link, and the changelog has breadcrumbs
- `hideTitle: true` at the top of a page [hides its title](/writing#page-settings)
- [Your own colours for diagrams](/configure/themes#set-the-colours-of-diagrams)
- [Class names that stay the same](/configure/themes#class-names-you-can-use), for your own CSS
- Folder names are in sentence case: `error-codes` is now "Error codes", not "Error Codes". To choose the words yourself, give the folder an `index.md` with a `title`
- With `allowHtml`, search, `llms.txt` and the Markdown versions of pages no longer have HTML tags in them
- With `allowHtml`, a landing page with its own `<h1>` no longer gets a second title
- Fixed: a link to a section of a guide loaded the whole page again, and stopped too far above the heading
- Fixed: in the API reference, the progress bar at the top stayed after a link to another section
- Fixed: search dropped the marks in names such as `C#` and `get_it`
- Fixed: a page with only a heading was named after its file

## 0.5.0 (25 December 2026)

- Markdown now follows the [CommonMark](https://commonmark.org) standard, read by [markdown-it](https://github.com/markdown-it/markdown-it). Link references, underlined headings, indented code, named characters such as `&copy;`, and HTML inside a sentence all work
- [Footnotes](/writing/markdown#footnotes)
- [Spellings from other tools](/writing/markdown#coming-from-another-tool): `:::note[Title]`, `> [!TIP] Title`, `@tab:active`, and more colons on an outer block
- [Webhooks](/api#describe-your-webhooks) from your OpenAPI document, in the reference, search and the changelog
- [`docly dev`](/get-started/static-site#see-your-changes-as-you-write): see your changes as you save them
- `docly build` lists [links that lead nowhere](/get-started/static-site#find-links-that-lead-nowhere). Add `--strict` to stop the build when it finds one
- [Redirects](/configure/hosting#keep-old-addresses-working), so old addresses keep working
- ["Edit this page" and the date a page last changed](/configure/edit-links)
- [A picture when a page is shared](/configure/hosting#show-a-picture-when-a-page-is-shared)
- [File names on code blocks](/writing/markdown#file-names-on-code)
- [Partials](/writing#use-the-same-text-on-several-pages): write text once and show it on several pages
- Guides and folders whose name starts with `_` are now partials, not pages. Rename them to keep them as pages
- Links to phone numbers and apps, such as `tel:`, work
- Text indented by four spaces is now a code block, as the standard says
- A line of `---` directly under a paragraph now makes it a heading. Leave a blank line between them for a divider
- A line above the links at the end of each page
- The published stylesheet is smaller
- Fixed: with Ask AI open, guides were squeezed into a narrow column on smaller windows
- Fixed: search listed headings from code samples, and some results opened the wrong heading
- Fixed: Markdown with hundreds of blocks inside each other could stop a .NET app
- Fixed: backticks in a page's title were shown as they are. The heading now shows code, and menus, search and the browser tab show plain text
- Fixed: a site without an API had an "API" menu. It is now called "More"
- Fixed: the changelog's sidebar listed every guide, and its "API reference" link could open the home page
- Fixed: choosing another API version or language opened "Page not found" when it doesn't have the page you were on. It now opens its first page
- Fixed: the language links on the "Page not found" page led nowhere
- Fixed: a site with only guides, in a folder such as `/guides`, had no page at its root
- Fixed: picking an earlier chat in Ask AI left the list open, with an error in the console
- Fixed: in the Markdown versions of pages, links to the home page of a site under a path or in another language were broken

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
