# 📚 Bookstore Web App — Project README

## Project Overview

A full-stack online bookstore application built with:
- **Backend:** ASP.NET Core Web API (.NET 8) with controllers
- **Frontend:** React + Vite + TypeScript
- **Database:** SQLite (`Bookstore.sqlite` — already downloaded, place in `/backend`)
- **Styling:** Bootstrap
- **ORM:** Entity Framework Core (Sqlite)

This app displays a paginated, sortable list of books from a prepopulated SQLite database.

---

## Folder Structure

```
Mission12/
├── backend/           ← ASP.NET Core Web API
│   ├── Models/
│   │   └── Book.cs               ← POCO model matching DB schema
│   ├── Data/
│   │   └── BookstoreContext.cs   ← EF Core DbContext
│   ├── Controllers/
│   │   └── BookController.cs     ← GET endpoint with pagination + sorting
│   ├── Bookstore.sqlite          ← SQLite database file (place here)
│   ├── appsettings.json          ← DB connection string goes here
│   └── Program.cs                ← CORS + DbContext registration
│
├── frontend/          ← React + Vite + TypeScript
│   ├── src/
│   │   ├── components/
│   │   │   └── BookList.tsx      ← Main component: table, pagination, sort
│   │   ├── App.tsx               ← Mounts BookList component
│   │   └── main.tsx
│   └── package.json
│
└── README.md
```

---

## Database Schema

The SQLite database has a table called `Books` with the following columns. **The C# model must match these exactly:**

| Column       | Type    | Required |
|--------------|---------|----------|
| BookId       | int     | ✅ (PK)  |
| Title        | string  | ✅       |
| Author       | string  | ✅       |
| Publisher    | string  | ✅       |
| ISBN         | string  | ✅       |
| Classification | string | ✅      |
| NumPages     | int     | ✅       |
| Price        | decimal | ✅       |

---

## Backend Setup Instructions

### 1. Initialize the project
```bash
cd Mission12
mkdir backend
cd backend
dotnet new webapi --use-controllers -f net8.0
```

### 2. Install EF Core SQLite
```bash
dotnet add package Microsoft.EntityFrameworkCore.Sqlite
```

### 3. Place the database
Copy `Bookstore.sqlite` into the `/backend` folder.

### 4. Add connection string to `appsettings.json`
```json
"ConnectionStrings": {
  "BookstoreConnection": "Data Source=Bookstore.sqlite"
}
```

### 5. Create the Book model (`Models/Book.cs`)
- Must match the DB columns above exactly (including casing)
- Use `BookId` as the primary key

### 6. Create the DbContext (`Data/BookstoreContext.cs`)
- Inherit from `DbContext`
- Define `DbSet<Book> Books`

### 7. Register in `Program.cs`
- Register DbContext with `AddDbContext` using the SQLite connection string
- Configure CORS to allow `http://localhost:3000` (the React dev server)

### 8. Create the API Controller (`Controllers/BookController.cs`)
- Inject `BookstoreContext` via constructor
- Implement a `GET` endpoint at `/api/book` that accepts:
  - `pageSize` (int) — number of books per page
  - `pageNum` (int) — current page number
  - `sortBy` (string, optional) — sort field, default is `Title`
- Pagination logic:
  ```csharp
  var skip = (pageNum - 1) * pageSize;
  var books = context.Books
      .OrderBy(b => b.Title)   // sortable
      .Skip(skip)
      .Take(pageSize)
      .ToList();
  var totalCount = context.Books.Count();
  return Ok(new { books, totalCount });
  ```

---

## Frontend Setup Instructions

### 1. Initialize the project
```bash
cd Mission12
npm create vite@latest frontend -- --template react-ts
cd frontend
npm install
npm install bootstrap
```

### 2. Import Bootstrap in `main.tsx`
```ts
import 'bootstrap/dist/css/bootstrap.min.css';
```

### 3. TypeScript Interface
Define a `Book` interface matching the backend JSON keys exactly:
```ts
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
```

### 4. BookList Component (`src/components/BookList.tsx`)
Use the following state hooks:
```ts
const [books, setBooks] = useState<Book[]>([]);
const [pageSize, setPageSize] = useState(5);
const [pageNum, setPageNum] = useState(1);
const [totalItems, setTotalItems] = useState(0);
const [sortBy, setSortBy] = useState('title');
```

Use `useEffect` to fetch from the backend:
```ts
useEffect(() => {
  fetch(`http://localhost:5000/api/book?pageSize=${pageSize}&pageNum=${pageNum}&sortBy=${sortBy}`)
    .then(res => res.json())
    .then(data => {
      setBooks(data.books);
      setTotalItems(data.totalCount);
    });
}, [pageSize, pageNum, sortBy]);
```

### 5. UI Features to implement
- **Bootstrap table** displaying all book fields
- **Pagination buttons** — generate using `Array.from({ length: totalPages }, (_, i) => i + 1)`; disable the current page button
- **Page size dropdown** — options: 5, 10, 25; changing it resets `pageNum` to 1
- **Sort by Title** — a button or column header click that sets `sortBy` to `'title'`

### 6. Mount in `App.tsx`
```tsx
import BookList from './components/BookList';
function App() {
  return <BookList />;
}
```

---

## Running the App

### Start backend:
```bash
cd backend
dotnet run
```
Backend runs on `http://localhost:5000` (or check the console for the port).

### Start frontend:
```bash
cd frontend
npm run dev
```
Frontend runs on `http://localhost:3000`.

---

## Key Requirements Checklist

- [ ] Book model matches DB schema exactly
- [ ] All fields are required (no nullable unless DB allows it)
- [ ] GET endpoint returns both `books` list and `totalCount`
- [ ] Pagination works (5 books per page by default)
- [ ] User can change page size (dropdown)
- [ ] User can sort by title
- [ ] Styled with Bootstrap
- [ ] `BookList` component added to `App.tsx`