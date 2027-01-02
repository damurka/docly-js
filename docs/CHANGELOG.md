What changed in `@damurka/docly` (npm) and `Docly.AspNetCore` (NuGet).

## 0.9.0 (2 January 2027)

### For AI tools

- New: an [MCP server](/configure/mcp), so that coding assistants can search your docs. One setting turns it on in an app, and a command does it for sites that are only files

### For APIs

- New: Docly documents [GraphQL APIs and AsyncAPI documents](/api/other-apis), beside OpenAPI
- New: readers see [answers that come in pieces](/api/try-it#answers-that-come-in-pieces), as AI APIs send them, and can stop them
- New: [callbacks](/api#show-what-your-api-sends-later), and which value of a `discriminator` is for which object
- Fixed: [fields that only the server writes](/api#leave-fields-out-of-samples) were in the sample request and in the list of its fields. Those that are only written were in the example answer

### For guides

- New: [versions of your guides](/writing/versions), each with its own menu and search
- New: a [blog](/writing/blog), with an RSS feed
- New: [videos](/writing/markdown#videos). One from YouTube or Vimeo loads only when a reader starts it
- New: search finds "refunds" when you type "refnuds". So do Ask AI and the MCP server
- New: [right-to-left languages](/writing/languages) have their own layout, and the buttons are in Arabic too

### Faster pages

- Changed: a guide downloads about a third of what it did. The rest comes when a reader uses something that needs it, such as Ask AI

### For R packages

- New: [a site for the version in development](/get-started/r-packages#keep-a-site-for-the-version-in-development), at `/dev/`

## 0.8.7 (31 December 2026)

- Fixed: at 1280 pixels and narrower, **Authorize** became a padlock with no name, and screen readers couldn't say what it was. It now keeps its word on every screen
- Fixed on phones: the definition of a [glossary](/writing/components) term could run past the side of the screen and make the page wider. It now stays on the screen

## 0.8.6 (31 December 2026)

- Fixed: ▶ beside a sample did nothing when the request had no example answer. It now sends the request and shows the answer under the sample
- Fixed: the [Workbench](/api/try-it) opened on the first request of the whole reference. It now opens on the one you're reading, and keeps a form you've filled in
- Fixed: a list in the address was sent as `?tags=["a","b"]`, and code samples showed it that way. It's now `?tags=a&tags=b`, or what `style` and `explode` in your OpenAPI document say
- Fixed: a request with an empty path field was sent to an address such as `/orders/{id}`. Readers are now asked to fill it in
- Fixed: the last requests on a page lost their place in the menu and the address when you opened them
- Fixed on phones and tablets: the Workbench's buttons covered its fields, and a long address made the page wider than the screen
- New: when an answer is a file, such as a PDF, readers can [download it](/api/try-it#answers-that-are-files). Before, it showed as unreadable symbols

## 0.8.5 (31 December 2026)

- New: Docly works with a strict [Content-Security-Policy](/configure/security-policy). Its pages no longer have code of their own: each script and style is a file, so you don't need `'unsafe-inline'`, hashes or nonces
- Fixed under such a policy: `accentColor`, `customCss`, Google Analytics, sign-in for Try it, and centred or right-aligned table columns
- Changed: your `customCss` is now a file, `_assets/site.css`. If it has an address without `/` at the start, such as `url(images/back.png)`, add the `/`

## 0.8.4 (31 December 2026)

- New for Express, Next.js and other Node servers: [`docly("_docly.yml")`](/get-started/express#keep-the-settings-in-a-file) reads its settings from a file, the same one `docly build` uses. A second argument adds settings in code, such as functions. `readSettings` gives you what is in the file
- New for .NET: [`Book` in `appsettings.json`](/writing/book#make-the-book-for-a-net-site), and `docly build --config appsettings.json` makes the PDF from it. You no longer need a second settings file for the book

## 0.8.3 (31 December 2026)

- New: the [PDF book](/writing/book) has bookmarks, so your PDF reader can list its chapters beside the pages
- New for the PDF book: `pageSize` and `accentColor` [set its paper and its colour](/writing/book#change-the-book). It uses your site's `accentColor` unless you give it its own
- Fixed in the PDF book: when the script that lays out the pages didn't load, the contents had no page numbers and nothing said so. Docly now downloads that script once for all your books, tries again when the connection fails, then warns you

## 0.8.0 to 0.8.2 (30 December 2026)

### 0.8.2

- New: [one HTML file](/get-started/one-file#add-guides-and-a-changelog) can have guides and a changelog, with `guides` and `changelog`. It also takes `feedbackEndpoint`
- New: with `basePath`, one HTML file gives [each page its own address](/get-started/one-file#let-google-find-each-page), such as `/docs/install` instead of `/docs#/install`. Search engines can then list each page, with its own title and description
- Fixed in one HTML file: a blank page when you host `docly.js` yourself, on a server that doesn't say how its files are encoded
- The guide shows how to add a sitemap, link previews and links for AI tools to one HTML file
- Fixed: a changelog that starts with `# Changelog` showed that title twice

### 0.8.1

- Fixed: docs at the top of a site, `/`, never answered when Docly couldn't find an OpenAPI document. It kept asking itself for one. Now readers see what's missing. In .NET, this stopped the app, also when `MapDocly("/")` came before `MapOpenApi()`. Sites with `spec: false` or `GuidesOnly` were fine
- New for Node.js: when the OpenAPI document can't be found, the message says to set `spec: false` if your site has only guides
- The guides explain `keepSeconds` and `KeepFor`, which say how long to keep a copy of another app's docs

### 0.8.0

- New for .NET: Ask AI can use [the `IChatClient` your app already has](/configure/ask-ai#or-use-the-ai-your-net-app-already-has), without a function. There's a limit of 500 questions a day unless you change it
- New: [one line answers questions about docs that another app serves](/configure/ask-ai#when-your-docs-are-in-another-app): `doclyAsk` for Express, `createAsk` for other servers, and `MapDoclyAsk` in .NET
- New: `createSearch`, and `AddDoclySearch` in .NET, can also search docs that another app serves. Give them the address of its `ai/corpus.json`
- Changed: when a model gives no text, readers see that the assistant isn't available, instead of an empty answer
- New: `prepare` on `createSearch`, and `PrepareAsync` in .NET, give what to send a model for a question
- New: `rules` [replaces Docly's instructions](/configure/ask-ai#add-your-own-rules) for the assistant. `instructions` still adds to them
- New: [quotas for Ask AI](/configure/ask-ai#limit-the-questions): `perReaderPerHour` and `perDay`
- New: Docly can [receive feedback itself](/configure/feedback), and add it to a file or give it to your function
- Fixed for .NET: with `GuidesOnly` in `appsettings.json`, guides were below `/guides`, the title was "API Reference", and edits took a minute to show in development. Settings in code were right. If your guides moved to `/guides` this way, they move back to the root. To keep them, set `GuidesRoute` to `"guides"`
- New: every page tells search engines and AI tools [what it is](/configure/hosting#search-engines): its title, dates, authors and the pages above it, as JSON-LD
- New: [skills](/configure/ai-tools#publish-skills) are also at `.well-known/agent-skills`, the standard's new address, with a check that each file is complete. The old address still works
- New: every page links to its `llms.txt`, as version 2 of llms.txt asks
- Changed: in `ai/corpus.json`, a translation always names the page it translates, in `translationOf`

## 0.6.9 to 0.7.0 (29 December 2026)

### 0.7.0

- New: `askAi` [answers readers' questions from your own server](/configure/ask-ai#answer-from-your-server). Docly finds the pages and writes the instructions, and your function asks the model
- New: `createSearch`, and `DoclySearch` in .NET, [search your docs from your own code](/configure/ask-ai#search-your-docs-from-code)
- New: `corpus` puts [every page in one file for your own assistant](/configure/ai-tools#give-your-own-assistant-one-file), `ai/corpus.json`
- New: `content` is one folder for guides and images. A site of guides only uses a folder called `content` when you name none
- New: Ask AI also sends your endpoint the reader's language, as `locale`, and the page's address, as `context.url`
- New: `docly build` and `docly dev` [need no options](/get-started/static-site). They find `openapi.json` and a folder of guides called `content`
- New: a [misspelled setting](/get-started/troubleshooting#a-setting-does-nothing) is named, with the one you probably meant. `--strict` stops at it
- New: a server's log names a folder that isn't there, such as `contnet`
- New for .NET: `dotnet publish` [includes your `content` folder](/get-started/aspnet-core#publish-your-guides-with-the-app)
- Changed: a site of guides only has them at the root, so `/guides/install` is now `/install`. The old addresses lead to the new ones. To keep them, set `guidesRoute` to `"guides"`
- Changed: a site of guides only has the title "Documentation" when you set none
- Changed: while you develop, an edit to a guide shows when you reload the page
- Changed: the log has a line for each redirect that leads nowhere. On npm, a site of guides only now checks them when it starts
- Fixed: with Express, the redirects were checked again at every page

### 0.6.9

- New: your docs in [one HTML file](/get-started/one-file), with a script tag and nothing to install
- New: `tryItProxy` [sends try-it requests through your app](/api/try-it#send-requests-through-your-app), for an API that blocks requests from other sites (CORS)
- New: `auth` [makes testing easier](/api/authorization#make-testing-easier). Choose the sign-in to prefer, remember readers' keys, and fill in a test key while you develop
- New: [code samples](/api/code-samples) in Kotlin, Swift, Rust and PowerShell. To keep the ones you had, list them in `languages`
- Fixed: the Authorize window said that reloading the page clears your key. It's gone when you close the tab
- Fixed: an address that doesn't exist could give an error 500 instead of the 404 page, if a section had only pages with `hidden: true`. In 0.6.8 this was on .NET only
- Fixed: with [`prefixDefaultLocale`](/writing/languages#give-every-language-a-prefix), an address that doesn't exist, such as `/favicon.ico`, went to `/en/favicon.ico` before the 404. It is now a 404 at once. An old address goes straight to its new page
- New: with `prefixDefaultLocale`, an address without a language, such as `/`, leads to [the one the reader picked](/writing/languages#give-every-language-a-prefix), instead of always the first
- New for .NET: `FallThrough` lets docs at `/` [share it with your app](/get-started/aspnet-core#share-the-root-with-your-app)
- New for .NET: `AddDocly` [reads your settings from `appsettings.json`](/configure/options-dotnet#keep-the-settings-in-a-json-file)
- New for .NET: header and Help links can have [a name in each language](/configure/header#links-in-several-languages)
- New: the server's log names the [redirects](/configure/hosting#keep-old-addresses-working) that lead to a page that doesn't exist

## 0.6.3 to 0.6.8 (27 December 2026)

### 0.6.8

- New for R packages: [`lastUpdated`](/get-started/r-packages#when-each-page-changed) also dates the help pages, the vignettes and the README, in the pages and in `sitemap.xml`

### 0.6.7

- New for R packages: each help page and vignette links to its source file. [Turn it off](/get-started/r-packages#turn-off-the-source-links) with `sourceLinks: false`
- New for R packages: functions in R code link to their help pages, and `dplyr::filter()` in your text to its help on CRAN
- New for R packages: the addresses of an old pkgdown site lead to the new pages, so you don't need to list them in `redirects`. Your own still win
- New for R packages: in the changelog, `#12` and `@name` are links, and each version shows the day it came out on CRAN. Docly for R looks up the days
- New for R packages: [tabs](/get-started/r-packages#tabs-in-vignettes) with `{.tabset}`, and [citations](/get-started/r-packages#citations-in-vignettes) with `bibliography`
- New for R packages: R code in the text of help pages (`\Sexpr`) shows what it gives. Docly for R runs it
- New for R packages: examples in `\dontrun{}` have the title "Not run"
- New: `author` and `date` in a guide's settings are shown under its title. Vignettes have them too. [All page settings](/writing)
- Changed: the versions in a changelog are listed on the left, instead of on the right
- Changed for R packages: help links to other packages go to CRAN instead of rdrr.io, so they work for new packages too

### 0.6.6

- Fixed for R packages: a license written in Markdown was shown as code when its file is named `LICENSE`, without `.md`

### 0.6.5

- New for R packages: a CRAN icon beside the GitHub one, when the package is on CRAN
- New icon: `cran`
- Fixed for R packages: the license page of a CC BY package showed parts of the text as code. It now has headings and lists

### 0.6.4

- New for R packages: "View on CRAN" on the About page, when the package is there. Docly for R looks it up
- New for R packages: the line at the bottom of each page links to the code of conduct

### 0.6.3

- New: `versionLabel` puts text, such as a version, beside your site's name. R packages get theirs from `DESCRIPTION`, and development versions are amber. [How to use it](/configure/header#a-version-beside-the-name)
- New for R packages: the logo in `man/figures` is in the header, and is the browser tab's icon
- New for R packages: `my_function()` links to its help page on pages of your own too, not only in vignettes and the README
- Fixed: the version beside the name used the font of headings
- Fixed: in vignettes, formulas in `\\(…\\)` and `\\[…\\]` were shown as text
- Fixed: in vignettes with `#` for their sections, the first heading was missing, and the others weren't in "On this page"
- Fixed: on home pages, the first of several paragraphs under a heading looked different from the others
- Fixed: on home pages, pictures were narrower than the page

## 0.6.0 to 0.6.2 (26 December 2026)

### 0.6.2

- New in npm: `_docly.yml`, one settings file for an R package: its look, its links, and the groups of its functions and articles. It works for other sites too. [How to use it](/get-started/r-packages#change-how-it-looks)
- `_pkgdown.yml` is still read when `_docly.yml` has no groups
- New: a wrong name in either file is pointed out when you build
- New: a code block marked `output` shows what a command prints, joined to the code above it. An `:::output` block does the same for pictures and tables. In R vignettes and READMEs, text, plots and tables get this look by themselves. [Try it](/writing/markdown#what-a-command-prints)
- New for R packages: an About section with the authors, citation, license, contributing guide and code of conduct, and links to the source code and to report a problem. [See what goes where](/get-started/r-packages#authors-citation-and-license)
- New: `footerText` puts a line of your own at the bottom of each page. R packages get one with their authors, license and citation. [How to use it](/configure/header#a-line-in-the-footer)
- New for R packages: help pages show what their examples give, and HTML tables such as those of `kable(format = "html")` and gt look like the rest of the site. [See results and plots](/get-started/r-packages#results-and-plots)
- A YAML file that repeats itself millions of times with aliases is refused, so it can't use up a server's memory
- New in npm: `docly --version` shows which version you have
- Better "Page not found", with a look of its own: it underlines the wrong part of the address, suggests the pages you may have meant, and links to the home page, search and the main sections
- Clearer errors in the browser: when the API document, a request or Ask AI fails, the page says what to check, and most have a "Try again" button
- Clearer errors in npm's command line: a wrong file name, option or command shows the one you may have meant
- Fixed: "Try it", the server list and the response codes did nothing when the API document couldn't load. They now say so, and try again on the next click
- Fixed: in a knitted vignette, a plot with a caption or alternative text was missing

### 0.6.1

- New in npm: `allowedHosts`, for docs on a server with `spec` as a path. It stops a request with a false `Host` header from sending your server to another one. [How to set it](/configure/hosting#allow-only-your-own-hosts)
- Without it, everything works as before, with a warning in the server's log

### 0.6.0

**Security fixes.** Update soon if your docs are on a server: most of these are about servers. For sites made with `docly build`, see the one about hidden files.

- Fixed: text in an OpenAPI document could run a script in the reader's browser, through `minimum`, `maximum`, `minLength` or `maxLength`. **Update if your documents come from people you don't fully trust.** Sites made with `docly build` need to be built again
- Fixed, npm: some wrong addresses could stop a server
- Fixed: with `spec` as a path, a request with a false `Host` header could send the server on to another host, through a redirect. If your path redirects to another host, use the full address. [Which hosts to accept](/configure/hosting#which-address-docly-loads-your-document-from)
- Fixed: with `spec` as an address on another site, readers' cookies and `Authorization` header were sent to that site. They now go to your own site only
- Fixed: a request with a false `Host` header could change the document other readers saw, when `spec` is a path such as `/openapi.json`. In .NET too, for a document Docly fetches or gets from an endpoint
- Fixed: a document from a `spec` function, or `SpecProvider` in .NET, could be shown to another reader. [When Docly calls it](/api#a-document-for-each-reader)
- Fixed, .NET: when Docly fetched the document, a cookie your site set in its answer was kept and sent with other readers' requests
- Fixed: a server could keep a copy of the document for every cookie it saw, with no limit. It keeps 100 values at most
- Fixed: readers saw why a document couldn't load, with its full address. The reason is now in the server's log only
- Fixed: hidden files in the folder of `publicDir` or `PublicPath`, such as `.env` and `.git`, were served, and copied into sites made with `docly build`. If you had any there, change the passwords and keys in them. On Windows, their short names, such as `ENV~1.TXT`, are blocked too
- Fixed: a copied cURL sample could run a command, if the OpenAPI document had `$(…)` in an address, a header or a form field. Ruby samples too, in the body
- Fixed: a few kinds of unusual text took seconds to read: many blank lines or long lists in brackets in YAML, `$$` without an end, and spaces in an `@step`
- Fixed: a link in your settings or OpenAPI document with a space or a line break in front of `javascript:` was kept. The sign-in window has the same check now
- Fixed, .NET: a server kept pages that don't exist, for a minute each
- Browsers are told not to guess a file's type (`X-Content-Type-Options`)

**Simpler themes.** Three colours make a theme now. [How to write one](/configure/themes#make-it-your-own)

- Set `--accent`, `--bg` and `--text`, and Docly works out the other colours. The ones you set yourself stay as they are
- The dark theme is worked out too. **If you set your colours for light only, your dark theme changes:** it now uses your colours, not Docly's
- The text on buttons is black or white, whichever can be read. `--accent-text` still sets it
- `accentColor` gets a lighter version for the dark theme, where some colours were hard to read. A colour in `customCss` wins over it
- New settings for sizes: `--text-size`, `--h1-size`, `--h2-size`, `--h3-size`, `--home-h2-size`, `--heading-weight` and `--brand-size`
- New settings for the banner of a landing page: `--hero-bg`, `--hero-text`, `--hero-link`, `--hero-button`, `--hero-button-text` and `--hero-size`
- Your own CSS wins over Docly's, however short its selectors are. **Check your site if you have `customCss`:** a rule such as `a { color: green; }`, which had little effect before, reaches everything it names
- The ready-made themes have slightly different greys, with more contrast in small text
- Text, corners and spacing come in fewer sizes, so some move by a pixel or two
- Line numbers in guides are level with their code
- Landing pages have larger headings, with softer text under them, and the banner's picture has no border or shadow
- List dots and numbers have the colour of links
- On phones, long names go onto the next line, and a wide diagram keeps a readable size and scrolls sideways

Also in this version:

- Fixed: on Mac and Linux, `docly build` with a full path to the OpenAPI document made a site without its API pages
- Fixed, npm: a type file was missing from the package, so TypeScript could stop with an error in it
- Fixed: picking an earlier chat in Ask AI left the list open, with an error in the console
- Fixed: in the Markdown versions of pages, `[[term]]` had lost its definition from the glossary
- Ask AI shows your endpoint's own words when it can't answer, such as "Try again tomorrow". [What to send back](/configure/ask-ai#what-to-send-back)
- Ask AI sends the last 20 messages of a chat, not all of them
- New guides: [Public Ask AI](/configure/public-ask-ai), with limits for docs anyone can read, and a fuller [Languages](/writing/languages) with all the interface's words to translate
- **If you copied the older Ask AI example, replace it.** It put text from the reader in the model's instructions, so anyone could change them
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

## 0.5.0 to 0.5.2 (25 December 2026)

### 0.5.2

- Fixed: switching between light and dark made the page's pictures disappear for a moment
- Fixed: on a site with no API, the search box offered to search "endpoints and schemas". It now says "Search the docs…"

### 0.5.1

- [A new menu on phones and tablets](/configure/header#on-small-screens): it opens over the page, with the search box and one level of the site at a time. The header shows the page's name
- "On this page" is a button on smaller screens. Before, the list was missing there
- Every folder in the breadcrumbs is a link, and the changelog has breadcrumbs
- `hideTitle: true` at the top of a page [hides its title](/writing#page-settings)
- [Your own colours for diagrams](/configure/themes#diagrams)
- [Class names that stay the same](/configure/themes#class-names-you-can-use), for your own CSS
- Folder names are in sentence case: `error-codes` is now "Error codes", not "Error Codes". To choose the words yourself, give the folder an `index.md` with a `title`
- With `allowHtml`, search, `llms.txt` and the Markdown versions of pages no longer have HTML tags in them
- With `allowHtml`, a landing page with its own `<h1>` no longer gets a second title
- Fixed: a link to a section of a guide loaded the whole page again, and stopped too far above the heading
- Fixed: in the API reference, the progress bar at the top stayed after a link to another section
- Fixed: search dropped the marks in names such as `C#` and `get_it`
- Fixed: a page with only a heading was named after its file

### 0.5.0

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

## 0.4.0 to 0.4.2 (24 December 2026)

### 0.4.2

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

### 0.4.1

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

### 0.4.0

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
