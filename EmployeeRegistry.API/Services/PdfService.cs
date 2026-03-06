using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using EmployeeRegistry.API.Models;

namespace EmployeeRegistry.API.Services;

public static class PdfService
{
    public static byte[] GenerateEmployeeListPdf(List<Employee> employees, string? searchTerm)
    {
        QuestPDF.Settings.License = LicenseType.Community;

        var document = Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4.Landscape());
                page.Margin(30);
                page.DefaultTextStyle(x => x.FontSize(10));

                page.Header().Column(col =>
                {
                    col.Item().Text("Employee Registry - Employee List")
                        .FontSize(18).Bold().FontColor(Colors.Blue.Darken3);
                    if (!string.IsNullOrEmpty(searchTerm))
                        col.Item().Text($"Filtered by: \"{searchTerm}\"").FontSize(10).Italic();
                    col.Item().PaddingBottom(10).LineHorizontal(1).LineColor(Colors.Grey.Medium);
                });

                page.Content().Table(table =>
                {
                    table.ColumnsDefinition(columns =>
                    {
                        columns.ConstantColumn(30);   // #
                        columns.RelativeColumn(3);     // Name
                        columns.RelativeColumn(2.5f);  // NID
                        columns.RelativeColumn(2);     // Phone
                        columns.RelativeColumn(2);     // Department
                        columns.RelativeColumn(1.5f);  // Basic Salary
                    });

                    // Header row
                    table.Header(header =>
                    {
                        header.Cell().Background(Colors.Blue.Darken3).Padding(5)
                            .Text("#").FontColor(Colors.White).Bold();
                        header.Cell().Background(Colors.Blue.Darken3).Padding(5)
                            .Text("Name").FontColor(Colors.White).Bold();
                        header.Cell().Background(Colors.Blue.Darken3).Padding(5)
                            .Text("NID").FontColor(Colors.White).Bold();
                        header.Cell().Background(Colors.Blue.Darken3).Padding(5)
                            .Text("Phone").FontColor(Colors.White).Bold();
                        header.Cell().Background(Colors.Blue.Darken3).Padding(5)
                            .Text("Department").FontColor(Colors.White).Bold();
                        header.Cell().Background(Colors.Blue.Darken3).Padding(5)
                            .Text("Basic Salary").FontColor(Colors.White).Bold();
                    });

                    for (int i = 0; i < employees.Count; i++)
                    {
                        var emp = employees[i];
                        var bg = i % 2 == 0 ? Colors.White : Colors.Grey.Lighten4;

                        table.Cell().Background(bg).Padding(5).Text($"{i + 1}");
                        table.Cell().Background(bg).Padding(5).Text(emp.Name);
                        table.Cell().Background(bg).Padding(5).Text(emp.NID);
                        table.Cell().Background(bg).Padding(5).Text(emp.Phone);
                        table.Cell().Background(bg).Padding(5).Text(emp.Department);
                        table.Cell().Background(bg).Padding(5).AlignRight()
                            .Text($"৳{emp.BasicSalary:N0}");
                    }
                });

                page.Footer().AlignCenter()
                    .Text(x => { x.Span("Page "); x.CurrentPageNumber(); x.Span(" of "); x.TotalPages(); });
            });
        });

        return document.GeneratePdf();
    }

    public static byte[] GenerateEmployeeCvPdf(Employee employee)
    {
        QuestPDF.Settings.License = LicenseType.Community;

        var document = Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4);
                page.Margin(40);
                page.DefaultTextStyle(x => x.FontSize(11));

                page.Header().Column(col =>
                {
                    col.Item().Text("Employee CV").FontSize(22).Bold().FontColor(Colors.Blue.Darken3);
                    col.Item().PaddingBottom(10).LineHorizontal(2).LineColor(Colors.Blue.Darken3);
                });

                page.Content().Column(col =>
                {
                    // Personal section
                    col.Item().PaddingTop(10).Text("Personal Information")
                        .FontSize(14).Bold().FontColor(Colors.Blue.Darken2);
                    col.Item().PaddingTop(5).LineHorizontal(0.5f).LineColor(Colors.Grey.Medium);

                    col.Item().PaddingTop(8).Row(row =>
                    {
                        row.RelativeColumn().Column(c =>
                        {
                            c.Item().Text(t => { t.Span("Name: ").Bold(); t.Span(employee.Name); });
                            c.Item().PaddingTop(4).Text(t => { t.Span("NID: ").Bold(); t.Span(employee.NID); });
                            c.Item().PaddingTop(4).Text(t => { t.Span("Phone: ").Bold(); t.Span(employee.Phone); });
                        });
                        row.RelativeColumn().Column(c =>
                        {
                            c.Item().Text(t => { t.Span("Department: ").Bold(); t.Span(employee.Department); });
                            c.Item().PaddingTop(4).Text(t => { t.Span("Basic Salary: ").Bold(); t.Span($"৳{employee.BasicSalary:N0}"); });
                        });
                    });

                    // Spouse section
                    col.Item().PaddingTop(20).Text("Spouse Information")
                        .FontSize(14).Bold().FontColor(Colors.Blue.Darken2);
                    col.Item().PaddingTop(5).LineHorizontal(0.5f).LineColor(Colors.Grey.Medium);

                    if (employee.Spouse != null)
                    {
                        col.Item().PaddingTop(8).Text(t => { t.Span("Name: ").Bold(); t.Span(employee.Spouse.Name); });
                        col.Item().PaddingTop(4).Text(t => { t.Span("NID: ").Bold(); t.Span(employee.Spouse.NID); });
                    }
                    else
                    {
                        col.Item().PaddingTop(8).Text("No spouse information recorded.").Italic().FontColor(Colors.Grey.Medium);
                    }

                    // Children section
                    col.Item().PaddingTop(20).Text("Children Information")
                        .FontSize(14).Bold().FontColor(Colors.Blue.Darken2);
                    col.Item().PaddingTop(5).LineHorizontal(0.5f).LineColor(Colors.Grey.Medium);

                    if (employee.Children.Any())
                    {
                        col.Item().PaddingTop(8).Table(table =>
                        {
                            table.ColumnsDefinition(columns =>
                            {
                                columns.ConstantColumn(30);
                                columns.RelativeColumn(3);
                                columns.RelativeColumn(2);
                            });

                            table.Header(header =>
                            {
                                header.Cell().Background(Colors.Blue.Lighten4).Padding(5).Text("#").Bold();
                                header.Cell().Background(Colors.Blue.Lighten4).Padding(5).Text("Name").Bold();
                                header.Cell().Background(Colors.Blue.Lighten4).Padding(5).Text("Date of Birth").Bold();
                            });

                            for (int i = 0; i < employee.Children.Count; i++)
                            {
                                var child = employee.Children[i];
                                var bg = i % 2 == 0 ? Colors.White : Colors.Grey.Lighten4;
                                table.Cell().Background(bg).Padding(5).Text($"{i + 1}");
                                table.Cell().Background(bg).Padding(5).Text(child.Name);
                                table.Cell().Background(bg).Padding(5).Text(child.DateOfBirth.ToString("dd MMM yyyy"));
                            }
                        });
                    }
                    else
                    {
                        col.Item().PaddingTop(8).Text("No children information recorded.").Italic().FontColor(Colors.Grey.Medium);
                    }
                });

                page.Footer().AlignCenter().Text($"Generated on {DateTime.Now:dd MMM yyyy}").FontSize(9).FontColor(Colors.Grey.Medium);
            });
        });

        return document.GeneratePdf();
    }
}
