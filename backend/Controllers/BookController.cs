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
        [FromQuery] string sortBy = "title")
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
        var books = await query
            .Skip(skip)
            .Take(pageSize)
            .ToListAsync();

        var totalCount = await context.Books.CountAsync();

        return Ok(new { books, totalCount });
    }
}
