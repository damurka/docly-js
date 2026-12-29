---
title: ASP.NET Core
description: Serve the docs from your .NET app with a NuGet package. No Node needed.
icon: code
order: 6
---

Add the docs to an app on .NET 8, 9 or 10. You don't need Node.js.

:::steps
### Install the package

```bash
dotnet add package Docly.AspNetCore
```

### Add the docs to your app

:::tabs
@tab .NET 9 and later
```csharp title="Program.cs"
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddOpenApi();

var app = builder.Build();
app.MapOpenApi();
app.MapDocly();

app.Run();
```
@tab .NET 8 with Swashbuckle
```csharp title="Program.cs"
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();
app.UseSwagger();
app.MapDocly("/docs", o => o.WithOpenApiRoutePattern("/swagger/{documentName}/swagger.json"));

app.Run();
```
:::

### Open the docs

Run your app and go to `/docs`.
:::

![The docs in your app: resources on the left, their description in the middle and code on the right](/images/reference-light.png#light)
![The docs in your app: resources on the left, their description in the middle and code on the right](/images/reference-dark.png#dark)

## Set options

```csharp
app.MapDocly("/docs", o =>
{
    o.WithTitle("Acme API")
     .WithThemePreset("ocean")
     .WithGuides("docs/guides")
     .WithChangelog("docs/CHANGELOG.md")
     .AddHeaderLink("Dashboard", "https://dashboard.acme.dev", primary: true);

    o.LogoUrl = "/logo.svg";
    o.EnableTryIt = !app.Environment.IsProduction();
});
```

See [every .NET option](../configure/options-dotnet.md).

## Common tasks

### Publish your guides with the app

A folder called `content` in your project is published for you. Name any others in your project file:

```xml title="YourApp.csproj"
<PropertyGroup>
  <DoclyContent>docs;CHANGELOG.md</DoclyContent>
</PropertyGroup>
```

- These replace `content`, so list it too if you use it.
- Paths are relative to the project file.
- To publish none, use `none`.

### Limit who can read the docs

```csharp
app.MapDocly().RequireAuthorization("Admins");
```

:::note Only the OpenAPI endpoint is protected?
Docly checks each reader against the same policy before showing them the document.
:::

### Load the OpenAPI document from somewhere else

Return it as JSON or YAML text:

```csharp
app.MapDocly("/docs", o => o.WithSpecProvider(async (context, name) =>
    await File.ReadAllTextAsync($"specs/{name}.json")));
```

### Serve guides without an API

Put your Markdown files in a folder called `content`, and images in `content/public`:

```csharp
app.MapDocly("/", o => o.GuidesOnly = true);
```

`content/install.md` becomes `/install`. For another folder, add `o.WithContent("docs")`.

### Share the root with your app

Docs at `/` answer every address that your app has no route for. If your app also has a fallback page, such as a single-page app, turn on `FallThrough`:

```csharp
app.UseStaticFiles();
app.MapDocly("/", o =>
{
    o.GuidesOnly = true;
    o.FallThrough = true;
});
app.MapFallbackToFile("app.html");
```

| Address | Who answers |
|---|---|
| `/`, your guides and their old addresses | The docs |
| Files in `PublicPath`, `llms.txt`, `sitemap.xml` | The docs |
| A wrong address below a language, such as `/fr/nothing` | The docs, with a 404 page |
| Files in `wwwroot` | Your app |
| Everything else | Your app |

If your docs have an API reference, `FallThrough` also needs [`PrefixDefaultLocale`](../writing/languages.md#give-every-language-a-prefix).

### Run behind a proxy

Your proxy may serve the app below a path, such as `/web`, and remove that path before the app sees it. Tell the app about it, before the other lines:

```csharp title="Program.cs"
app.Use((context, next) =>
{
    context.Request.PathBase = "/web";
    return next();
});
app.UseRouting();
```

Docly then adds `/web` to its own links and to `SignInUrl`, `SignUpUrl`, `PersonalizeEndpoint`, `AskAiEndpoint` and `FeedbackEndpoint`. Write those without it: `/auth/login`.

Is only your sign-in below `/web`, and not the docs? Then write its full path, `/web/auth/login`.

## Only in the npm package

These need the npm command line, which also works on a .NET project's OpenAPI document:

- [Static sites](static-site.md)
- [R packages](r-packages.md)
- [The PDF book](../writing/book.md)
