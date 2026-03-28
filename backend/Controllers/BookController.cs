using backend.Data;
using backend.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BookController(BookstoreContext context) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetBooks(
        [FromQuery] int pageSize = 5,
        [FromQuery] int pageNum = 1,
        [FromQuery] string sortBy = "title",
        [FromQuery] string? category = null)
    {
        if (pageSize < 1)
        {
            pageSize = 5;
        }

        if (pageNum < 1)
        {
            pageNum = 1;
        }

        IQueryable<Book> query = context.Books;

        if (!string.IsNullOrWhiteSpace(category))
        {
            query = query.Where(b => b.Classification == category);
        }

        if (string.Equals(sortBy, "numPages", StringComparison.OrdinalIgnoreCase))
        {
            query = query.OrderBy(b => b.NumPages);
        }
        else if (string.Equals(sortBy, "title", StringComparison.OrdinalIgnoreCase))
        {
            query = query.OrderBy(b => b.Title);
        }
        else
        {
            query = query.OrderBy(b => b.Title);
        }

        var skip = (pageNum - 1) * pageSize;

        var totalCount = await query.CountAsync();
        var books = await query
            .Skip(skip)
            .Take(pageSize)
            .ToListAsync();

        return Ok(new { books, totalCount });
    }

    [HttpGet("categories")]
    public IActionResult GetCategories()
    {
        var categories = context.Books
            .Select(b => b.Classification)
            .Distinct()
            .OrderBy(c => c)
            .ToList();

        return Ok(categories);
    }
}
