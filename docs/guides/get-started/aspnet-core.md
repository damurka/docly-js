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

Copy the folder by adding this to your project file:

```xml title="YourApp.csproj"
<ItemGroup>
  <None Update="docs\**" CopyToOutputDirectory="PreserveNewest" CopyToPublishDirectory="PreserveNewest" />
</ItemGroup>
```

Paths such as `docs/guides` are relative to the app's content root.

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

```csharp
app.MapDocly("/", o =>
{
    o.WithTitle("Handbook").WithGuides("docs");
    o.GuidesOnly = true;
    o.GuidesRoute = "";
});
```

## Only in the npm package

These need the npm command line, which also works on a .NET project's OpenAPI document:

- [Static sites](static-site.md)
- [R packages](r-packages.md)
- [The PDF book](../writing/book.md)
