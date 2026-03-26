import { useEffect, useMemo, useState } from 'react';

interface Book {
  bookId: number;
  title: string;
  author: string;
  publisher: string;
  isbn: string;
  classification: string;
  numPages: number;
  price: number;
}

function BookList() {
  const [books, setBooks] = useState<Book[]>([]);
  const [pageSize, setPageSize] = useState(5);
  const [pageNum, setPageNum] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [sortBy, setSortBy] = useState('title');

  useEffect(() => {
    fetch(
      `http://localhost:5000/api/book?pageSize=${pageSize}&pageNum=${pageNum}&sortBy=${sortBy}`
    )
      .then((res) => res.json())
      .then((data) => {
        setBooks(data.books);
        setTotalItems(data.totalCount);
      });
  }, [pageSize, pageNum, sortBy]);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(totalItems / pageSize)),
    [totalItems, pageSize]
  );

  const setSortAndResetPage = (sortField: 'title' | 'numPages') => {
    setSortBy(sortField);
    setPageNum(1);
  };

  return (
    <div className="container py-4">
      <h1 className="mb-3">Bookstore</h1>

      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <label htmlFor="pageSizeSelect" className="form-label me-2 mb-0">
            Page size:
          </label>
          <select
            id="pageSizeSelect"
            className="form-select d-inline-block w-auto"
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPageNum(1);
            }}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={25}>25</option>
          </select>
        </div>
      </div>

      <div className="table-responsive">
        <table className="table table-striped table-bordered align-middle">
          <thead className="table-light">
            <tr>
              <th>Book ID</th>
              <th
                role="button"
                onClick={() => setSortAndResetPage('title')}
                title="Sort by title"
                className={sortBy === 'title' ? 'fw-bold' : ''}
              >
                Title {sortBy === 'title' ? '↑' : ''}
              </th>
              <th>Author</th>
              <th>Publisher</th>
              <th>ISBN</th>
              <th>Classification</th>
              <th
                role="button"
                onClick={() => setSortAndResetPage('numPages')}
                title="Sort by number of pages"
                className={sortBy === 'numPages' ? 'fw-bold' : ''}
              >
                Num Pages {sortBy === 'numPages' ? '↑' : ''}
              </th>
              <th>Price</th>
            </tr>
          </thead>
          <tbody>
            {books.map((book) => (
              <tr key={book.bookId}>
                <td>{book.bookId}</td>
                <td>{book.title}</td>
                <td>{book.author}</td>
                <td>{book.publisher}</td>
                <td>{book.isbn}</td>
                <td>{book.classification}</td>
                <td>{book.numPages}</td>
                <td>${book.price.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="d-flex flex-wrap gap-2 mt-3">
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
          <button
            key={page}
            type="button"
            className="btn btn-outline-primary"
            disabled={page === pageNum}
            onClick={() => setPageNum(page)}
          >
            {page}
          </button>
        ))}
      </div>
    </div>
  );
}

export default BookList;
