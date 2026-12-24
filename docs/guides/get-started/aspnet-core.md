---
title: ASP.NET Core
description: Serve the docs from your .NET app with a NuGet package. No Node needed.
order: 6
---

`Docly.AspNetCore` supports .NET 8, 9 and 10. It renders the same pages as the npm package.

```bash
dotnet add package Docly.AspNetCore
```

## Add the docs to your app

:::tabs
@tab .NET 9 and later
```csharp
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddOpenApi();

var app = builder.Build();
app.MapOpenApi();
app.MapDocly();

app.Run();
```
@tab .NET 8 with Swashbuckle
```csharp
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();
app.UseSwagger();
app.MapDocly("/docs", o => o.WithOpenApiRoutePattern("/swagger/{documentName}/swagger.json"));

app.Run();
```
:::

Open `/docs` in your browser.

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

## Include the guides when you publish

Paths are relative to the app's content root. Copy the folder with the app by adding this to the project file:

```xml
<ItemGroup>
  <None Update="docs\**" CopyToOutputDirectory="PreserveNewest" CopyToPublishDirectory="PreserveNewest" />
</ItemGroup>
```

## Limit who can read the docs

`MapDocly` returns an endpoint group, so the usual methods work:

```csharp
app.MapDocly().RequireAuthorization("Admins");
```

If only your OpenAPI endpoint needs authorization, Docly checks each reader against the same policy before it puts the document in a page.

## Supply the OpenAPI document yourself

By default, Docly reads the document from your app. To load it from somewhere else, return it as JSON or YAML text:

```csharp
app.MapDocly("/docs", o => o.WithSpecProvider(async (context, name) =>
    await File.ReadAllTextAsync($"specs/{name}.json")));
```

## Serve guides without an API

```csharp
app.MapDocly("/", o =>
{
    o.WithTitle("Handbook").WithGuides("docs");
    o.GuidesOnly = true;
    o.GuidesRoute = "";
});
```

:::note
The [static site](static-site.md) builder, [R packages](r-packages.md) and the [PDF book](../writing/book.md) are part of the npm package's command line. You can run it on a .NET project's OpenAPI document too.
:::
