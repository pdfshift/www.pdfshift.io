---
title: "Rotativa alternative: ViewAsPdf without wkhtmltopdf"
description: "A Rotativa alternative for ASP.NET Core that keeps your Razor views and ViewAsPdf calls. PDFShift's Chromium prints them in place of wkhtmltopdf."
date: "2026-12-23"
dateModified: "2026-12-23"
author: "Cyril Nicodème"
faq:
  - question: "Is Rotativa still maintained?"
    answer: "Rotativa is maintained: Rotativa.AspNetCore 1.5.0 came out on October 8, 2026, and it supports .NET 10. But wkhtmltopdf, the program Rotativa runs to generate the PDF, isn't maintained, so the class on this page keeps Rotativa and replaces wkhtmltopdf."
  - question: "Does the class replace ViewAsImage too?"
    answer: "The class only covers ViewAsPdf, and ViewAsImage still runs wkhtmltoimage. If you use it, keep app.UseRotativa() and the Rotativa folder as they are, and delete only wkhtmltopdf. PDFShift generates images as well, so you can migrate those calls later by sending the same HTML to our PNG, JPEG or WebP endpoint."
---

You can drop wkhtmltopdf without dropping Rotativa, since PDFShift plugs into Rotativa itself. Add the one class below to your ASP.NET Core project, and the `ViewAsPdf` calls you already have will print with Chromium 142 on our servers, with CSS grid and flexbox working. You don't have to rewrite your Razor views for a new PDF library, and there's no browser to install or patch.

## Add this class to your project

Rotativa generates a PDF in two steps. It renders your Razor view to HTML, then it launches wkhtmltopdf on that HTML. The second step is a method you can override, so this class inherits Rotativa's `ViewAsPdf` and ships the HTML to PDFShift from that method. It works with Rotativa.AspNetCore on .NET 6 or later:

```csharp
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ViewFeatures;
using Rotativa.AspNetCore.Options;

namespace StockApp.Pdf;

public class ViewAsPdf : Rotativa.AspNetCore.ViewAsPdf
{
    // Rotativa's four constructors, so every call you have still compiles
    public ViewAsPdf(ViewDataDictionary? viewData = null, bool isPartialView = false, bool setBaseUrl = true)
        : base(viewData, isPartialView, setBaseUrl) { }
    public ViewAsPdf(string viewName, ViewDataDictionary? viewData = null, bool isPartialView = false, bool setBaseUrl = true)
        : base(viewName, viewData, isPartialView, setBaseUrl) { }
    public ViewAsPdf(object model, ViewDataDictionary? viewData = null, bool isPartialView = false, bool setBaseUrl = true)
        : base(model, viewData, isPartialView, setBaseUrl) { }
    public ViewAsPdf(string viewName, object model, ViewDataDictionary? viewData = null, bool isPartialView = false, bool setBaseUrl = true)
        : base(viewName, model, viewData, isPartialView, setBaseUrl) { }

    // HTML printed at the top or bottom of every page
    public string? Header { get; set; }
    public string? Footer { get; set; }

    protected override async Task<byte[]> CallTheDriver(ActionContext context)
    {
        if (!string.IsNullOrEmpty(CustomSwitches))
            throw new NotSupportedException("CustomSwitches holds wkhtmltopdf flags: use Header, Footer or a field in body");

        var body = new Dictionary<string, object?>
        {
            ["source"] = await GetHtmlFromView(context),
            ["format"] = PageWidth != null && PageHeight != null
                ? FormattableString.Invariant($"{PageWidth}mmx{PageHeight}mm")
                : (PageSize ?? Size.A4).ToString(),
            ["landscape"] = PageOrientation == Orientation.Landscape,
            ["margin"] = new
            {
                top = $"{PageMargins?.Top ?? 10}mm",
                right = $"{PageMargins?.Right ?? 10}mm",
                bottom = $"{PageMargins?.Bottom ?? 10}mm",
                left = $"{PageMargins?.Left ?? 10}mm"
            },
            ["disable_javascript"] = IsJavaScriptDisabled
        };
        if (Zoom != null) body["zoom"] = Zoom;
        if (Header != null) body["header"] = new { source = Header, height = "10mm" };
        if (Footer != null) body["footer"] = new { source = Footer, height = "10mm" };

        var http = context.HttpContext.RequestServices
            .GetRequiredService<IHttpClientFactory>().CreateClient("pdfshift");
        var response = await http.PostAsJsonAsync("v3/convert/pdf", body);
        if (!response.IsSuccessStatusCode)
            throw new HttpRequestException(
                $"PDFShift {(int)response.StatusCode}: {await response.Content.ReadAsStringAsync()}");
        return await response.Content.ReadAsByteArrayAsync();
    }
}
```

One line in `GlobalUsings.cs` makes your controllers use it. They keep their `using Rotativa.AspNetCore;` and don't need any edits, unless one of them writes out `Rotativa.AspNetCore.ViewAsPdf` in full:

```csharp
global using ViewAsPdf = StockApp.Pdf.ViewAsPdf;
```

Next, register the HTTP client in `Program.cs`. Then replace `app.UseRotativa()` with the `Setup` call, unless your app also calls `ViewAsImage`:

```csharp
builder.Services.AddHttpClient("pdfshift", client =>
{
    client.BaseAddress = new Uri("https://api.pdfshift.io/");
    client.DefaultRequestHeaders.Add("X-API-Key", builder.Configuration["PDFSHIFT_API_KEY"]);
});

var app = builder.Build();

// was: app.UseRotativa();
RotativaConfiguration.Setup(app.Environment.ContentRootPath, "");
```

Create a [free account](/register/) and set `PDFSHIFT_API_KEY` to your API key, for example as an environment variable. New accounts print with Chromium 142. If yours is an older one that still uses Chromium 116, add an `X-Processor-Version` header with the value `142` next to the API key.

`UseRotativa()` stops your app at startup if the `wwwroot/Rotativa` folder is missing. The `Setup` line points Rotativa at your project folder instead, which means you can delete wkhtmltopdf. If your app also calls `ViewAsImage`, keep `app.UseRotativa()` and delete only wkhtmltopdf, because `ViewAsImage` needs the other program in that folder.

<div role="img" aria-label="The StockApp project after the change. Added: Pdf/ViewAsPdf.cs and GlobalUsings.cs. Edited: Program.cs. Removed: wkhtmltopdf.exe from the Rotativa folder in wwwroot. The Controllers and Views folders have no changes." style="margin:24px 0;padding:18px 22px;border:1px solid #DBE4F2;border-radius:12px;background:#FFFFFF;color:#0A0C3D">
<div style="font-weight:600;padding-bottom:10px">Solution Explorer: StockApp</div>
<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:6px 0 6px 0px;border-top:1px solid #EEF2F8"><span style="font-family:'Source Code Pro',ui-monospace,monospace;font-size:15px">wwwroot/</span></div>
<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:6px 0 6px 20px;border-top:1px solid #EEF2F8"><span style="font-family:'Source Code Pro',ui-monospace,monospace;font-size:15px">Rotativa/</span></div>
<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:6px 0 6px 40px;border-top:1px solid #EEF2F8"><span style="font-family:'Source Code Pro',ui-monospace,monospace;font-size:15px;text-decoration:line-through;color:#4C556D">wkhtmltopdf.exe</span><span style="font-size:14px;font-weight:600;color:#4C556D;white-space:nowrap">Removed</span></div>
<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:6px 0 6px 0px;border-top:1px solid #EEF2F8"><span style="font-family:'Source Code Pro',ui-monospace,monospace;font-size:15px">Controllers/</span></div>
<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:6px 0 6px 20px;border-top:1px solid #EEF2F8"><span style="font-family:'Source Code Pro',ui-monospace,monospace;font-size:15px">ReportsController.cs</span></div>
<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:6px 0 6px 0px;border-top:1px solid #EEF2F8"><span style="font-family:'Source Code Pro',ui-monospace,monospace;font-size:15px">Pdf/</span></div>
<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:6px 0 6px 20px;border-top:1px solid #EEF2F8"><span style="font-family:'Source Code Pro',ui-monospace,monospace;font-size:15px">ViewAsPdf.cs</span><span style="font-size:14px;font-weight:600;color:#6C47FF;white-space:nowrap">Added</span></div>
<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:6px 0 6px 0px;border-top:1px solid #EEF2F8"><span style="font-family:'Source Code Pro',ui-monospace,monospace;font-size:15px">Views/</span></div>
<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:6px 0 6px 20px;border-top:1px solid #EEF2F8"><span style="font-family:'Source Code Pro',ui-monospace,monospace;font-size:15px">Reports/</span></div>
<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:6px 0 6px 40px;border-top:1px solid #EEF2F8"><span style="font-family:'Source Code Pro',ui-monospace,monospace;font-size:15px">StockReport.cshtml</span></div>
<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:6px 0 6px 0px;border-top:1px solid #EEF2F8"><span style="font-family:'Source Code Pro',ui-monospace,monospace;font-size:15px">GlobalUsings.cs</span><span style="font-size:14px;font-weight:600;color:#6C47FF;white-space:nowrap">Added</span></div>
<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:6px 0 6px 0px;border-top:1px solid #EEF2F8"><span style="font-family:'Source Code Pro',ui-monospace,monospace;font-size:15px">Program.cs</span><span style="font-size:14px;font-weight:600;color:#6C47FF;white-space:nowrap">Edited</span></div>
</div>

## A two-page stock report, printed from a Razor view

We ran our `ViewAsPdf` class on December 23, 2026, in a .NET 10 app with Rotativa.AspNetCore 1.5.0 and no wkhtmltopdf on the machine. Here's the controller action:

```csharp
public IActionResult StockReport() =>
    new ViewAsPdf("StockReport", model)
{
    FileName = "stock-report.pdf",
    PageMargins = new Margins(15, 12, 18, 12),
    Footer = "<div style=\"font-size:10px;text-align:center;width:100%\">Page {{page}} of {{total}}</div>"
};
```

<div style="border:1px solid #DBE4F2;background:#FFFFFF;border-radius:12px;padding:14px;margin:24px 0 8px">
<img src="/images/alternatives/rotativa-pdfshift-stock-report.png" width="1700" height="1179" alt="The two A4 pages of a warehouse stock report printed from a Razor view. Page 1 lists five products to reorder in two columns, then a table with 28 products, the low ones in orange. Page 2 repeats the table header and holds the other 17 products. The footers read Page 1 of 2 and Page 2 of 2." loading="lazy" style="display:block;width:100%;height:auto;border-radius:8px">
</div>

*The stock report PDFShift returned through `ViewAsPdf`: 45 products on two A4 pages.*

You can now write a PDF view with the same CSS as the rest of your app. This one uses flexbox for its header, CSS grid for the reorder list and CSS variables for its colors. wkhtmltopdf has no CSS grid, and [Rotativa's own author](https://www.reddit.com/r/dotnet/comments/1r1v3jx/) says it "doesn't support modern CSS".

The table header repeats on page 2 thanks to a single line of CSS, which you can add to your own views:

```html
<style>thead { break-inside: avoid; }</style>
```

When you try your own views, start with your longest document, since Chromium can break lines and pages in different places from wkhtmltopdf. A conversion can take up to 30 seconds on the free plan, and paid plans can go up to 15 minutes on request. Our wkhtmltopdf page lists [what changes in the PDF](/alternatives/wkhtmltopdf/#what-changes-in-the-pdf-when-you-switch).

## Which ViewAsPdf settings work, and which need a change

Nearly everything you set on a `ViewAsPdf` today will keep working. Search your code for `CustomSwitches` first, because it holds wkhtmltopdf's own flags.

| Setting | With the class |
|---|---|
| `FileName`, `ContentDisposition` | Works |
| `BuildFile(ControllerContext)` | Works, and returns the PDF's bytes |
| Model, `ViewData`, partial views | Work |
| `PageOrientation` | Works |
| `PageMargins` | Works, in millimeters. It's 10 mm on each side if you don't set it |
| `PageSize` | Works for A0 to A5, Letter, Legal, Tabloid and Ledger. For any other size, set `PageWidth` and `PageHeight`: B5 is 176 by 250 |
| `PageWidth`, `PageHeight` | Work, in millimeters |
| `Zoom` | Works, from 0.1 to 2 |
| `IsJavaScriptDisabled` | Works |
| `CustomSwitches` | Needs a change: the class throws an error until you move each flag to `Header`, `Footer` or a field in `body` |
| Other wkhtmltopdf options, like `IsGrayScale`, `Copies`, `UserStyleSheet` and `Cookies` | Need a check: the class ignores these, so look for them in your code before you switch |

If your `CustomSwitches` prints page numbers, move them to `Footer`:

```csharp
// Before
CustomSwitches = "--footer-center \"Page [page] of [topage]\" --footer-font-size 8"

// After
Footer = "<div style=\"font-size:10px;text-align:center;width:100%\">Page {{page}} of {{total}}</div>"
```

Headers and footers don't get your view's CSS, so put their styles on the elements, like in the example above. For other flags, our [table of wkhtmltopdf flags](/alternatives/wkhtmltopdf/#the-wkhtmltopdf-flags-you-use-and-their-pdfshift-parameters) gives the matching PDFShift fields.

## CSS and images on localhost

On a public site, our servers load your stylesheets and images as they are. Rotativa writes your site's address into the HTML, so a path like `/images/logo.png` still points to the right place.

On `localhost` or a company network, our servers can't reach those files, so the PDF comes back without them. The fix is to put them inside the HTML. This view reads a stylesheet and a logo from `wwwroot`:

```html
@inject IWebHostEnvironment Env
@{
    Layout = null;
    var css = System.IO.File.ReadAllText(System.IO.Path.Combine(Env.WebRootPath, "css/print.css"));
    var logo = Convert.ToBase64String(System.IO.File.ReadAllBytes(System.IO.Path.Combine(Env.WebRootPath, "logo.png")));
}
<!DOCTYPE html>
<html>
<head><style>@Html.Raw(css)</style></head>
<body><img src="data:image/png;base64,@logo" width="160" alt="Logo"></body>
</html>
```

Embedding the files in the HTML works the same on your laptop and in production, so it's a good default for any PDF view.

## Where your HTML goes

Your HTML goes to our servers in France to be printed, along with any customer data your views put in it. Each rendered view is sent to our API over HTTPS, and the PDF comes back in the same response. We don't store your documents by default, and if your legal team asks, here's our [data processing agreement](/legal/dpa/).

You'd be trusting us with your customers' data, so it's fair to ask how long we've done this and what our customers think. We've run PDFShift since 2018, and our customers rate it [4.8 out of 5](https://www.capterra.com/p/184246/PDFShift/reviews/) across 65 Capterra reviews.

## Rotativa.io, QuestPDF and the other options

Rotativa alternatives differ in how much of your code survives the move, and in what you still have to run.

| Option | What you keep | What you run | Price |
|---|---|---|---|
| **PDFShift** | **`ViewAsPdf` and your Razor views** | **Nothing** | **50 credits a month free, then from $9 for 500** |
| Rotativa.io | `ViewAsPdf` and your Razor views | Nothing | 100 PDFs a month free, then from $13 for 1,000 |
| PuppeteerSharp, Playwright | Your Razor views | Chromium, on your servers | Free (MIT) |
| [Gotenberg](/alternatives/gotenberg/) | Your Razor views | A Docker container with Chromium | Free (MIT) |
| IronPDF | Your Razor views | A .NET library with the engine inside | From $999 for one developer |
| SelectPdf | Your Razor views | A .NET library with the engine inside | From $499 for one developer, or free up to 5 pages a PDF |
| QuestPDF | Your C# models | A .NET library | Free under $1 million in yearly revenue, except for public companies and government bodies |

Prices as listed on December 23, 2026.

**Rotativa.io**, the hosted service from Rotativa's author, also keeps `ViewAsPdf`, but it swaps your package for its own client. The last stable release of that client is from January 2024 and targets .NET 6, with .NET 8 and .NET 10 support still in beta. With our class you stay on Rotativa.AspNetCore, which already supports .NET 10. Rotativa.io also keeps each PDF in Azure storage for five minutes to serve it, while ours comes straight back in the response. For 5,000 PDFs a month of up to 5 MB each, you'd pay $39 with us, while on Rotativa.io you'd need the $65 plan.

**PuppeteerSharp and Playwright** let you render HTML yourself for free. You'd have to install Chromium on every server, keep it updated, and give it the memory it needs. Our guide to [HTML to PDF in C#](/guides/html-to-pdf-csharp/) has the code for both libraries. Gotenberg puts the same browser in a container, but you still have to run it.

**IronPDF, SelectPdf and EVO PDF** are commercial .NET libraries with the engine inside. Your views stay as HTML, but the engine runs on your servers, so its memory and its updates are still your job.

**QuestPDF** is an option for new documents that don't have any HTML yet. You describe the page in C#, and since it doesn't read HTML, you'd have to write every Razor view again.

**DinkToPdf** also calls wkhtmltopdf, so switching to it leaves you with the same engine.

If you want to see the difference on your own documents, add the class and print one real view. The [free plan](/register/) needs no card, and a PDF of up to 5 MB uses one credit on every [plan](/pricing/).

## Frequently asked questions

### Is Rotativa still maintained?

Rotativa is maintained: Rotativa.AspNetCore 1.5.0 came out on October 8, 2026, and it supports .NET 10. But wkhtmltopdf, the program Rotativa runs to generate the PDF, isn't maintained, so the class on this page keeps Rotativa and replaces wkhtmltopdf.

### Does the class replace ViewAsImage too?

The class only covers `ViewAsPdf`, and `ViewAsImage` still runs wkhtmltoimage. If you use it, keep `app.UseRotativa()` and the `Rotativa` folder as they are, and delete only wkhtmltopdf. PDFShift generates images as well, so you can migrate those calls later by sending the same HTML to our PNG, JPEG or WebP endpoint.
