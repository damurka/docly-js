---
title: Analytics
description: Count visits with the tool you already use.
order: 5
---

Set `analytics` to a Google Analytics measurement ID, a script address, or an object with the script's `src` and its other attributes.

```js
// Google Analytics: just the measurement ID
docly({ analytics: 'G-XXXXXXXXXX' })

// Plausible
docly({ analytics: { src: 'https://plausible.io/js/script.js', 'data-domain': 'docs.example.com' } })

// Fathom
docly({ analytics: { src: 'https://cdn.usefathom.com/script.js', 'data-site': 'ABCDEFGH' } })

// Umami
docly({ analytics: { src: 'https://analytics.example.com/script.js', 'data-website-id': '3fa85f64-5717-4562-b3fc-2c963f66afa6' } })

// Simple Analytics
docly({ analytics: 'https://scripts.simpleanalyticscdn.com/latest.js' })

// Cloudflare Web Analytics
docly({ analytics: { src: 'https://static.cloudflareinsights.com/beacon.min.js', 'data-cf-beacon': '{"token":"XXXXXXXXXX"}' } })
```

A string starting with `G-` generates the full Google Analytics gtag snippet. Any other string is loaded as `<script defer src="...">`. An object with `src` and data attributes generates a single script tag.

## .NET

```csharp
app.MapDocly("/docs", o => o.WithAnalytics("G-XXXXXXXXXX"));

app.MapDocly("/docs", o => o.WithAnalytics(
    "https://plausible.io/js/script.js",
    new Dictionary<string, string> { ["data-domain"] = "docs.example.com" }));
```

## Other scripts

For a tool this doesn't cover, put its HTML in `headScripts` (`WithHeadScripts` in .NET). It is added to every page as it is.
