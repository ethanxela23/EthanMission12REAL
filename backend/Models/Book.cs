using System.ComponentModel.DataAnnotations.Schema;

namespace backend.Models;

public class Book
{
    public int BookId { get; set; }
    public required string Title { get; set; }
    public required string Author { get; set; }
    public required string Publisher { get; set; }
    public required string ISBN { get; set; }
    public required string Classification { get; set; }
    [Column("PageCount")]
    public int NumPages { get; set; }
    public decimal Price { get; set; }
}
