# 📚 Mission 12 — Bookstore Web App (Full Featured)

## Built On Top Of Mission 11
This project extends the Mission 11 bookstore. Mission 11 had:
- ASP.NET Core Web API (.NET 8) backend
- React + Vite + TypeScript frontend
- SQLite database (`Bookstore.sqlite`)
- Bootstrap styling
- Paginated, sortable book list

---

## Tech Stack
- **Backend:** ASP.NET Core Web API (.NET 8), Entity Framework Core (SQLite)
- **Frontend:** React + Vite + TypeScript
- **Styling:** Bootstrap 5
- **Database:** SQLite (`Bookstore.sqlite`)

---

## Folder Structure

```
EthanMission12/
├── backend/
│   ├── Models/
│   │   ├── Book.cs
│   │   └── CartItem.cs             ← NEW: cart item model
│   ├── Data/
│   │   └── BookstoreContext.cs
│   ├── Controllers/
│   │   ├── BookController.cs       ← UPDATED: add category filter
│   │   └── CartController.cs       ← NEW: cart CRUD endpoints
│   ├── Bookstore.sqlite
│   ├── appsettings.json
│   └── Program.cs
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── BookList.tsx         ← UPDATED: category filter, cart summary, Bootstrap grid
│   │   │   ├── CartPage.tsx         ← NEW: full cart page
│   │   │   └── CartSummary.tsx      ← NEW: summary widget shown on book list page
│   │   ├── context/
│   │   │   └── CartContext.tsx      ← NEW: React context for session cart state
│   │   ├── App.tsx                  ← UPDATED: routing between BookList and CartPage
│   │   └── main.tsx
│   └── package.json
│
└── MISSION12_README.md
```

---

## Database Schema

### Books Table (unchanged from Mission 11)
| Column         | Type    | Required |
|----------------|---------|----------|
| BookId         | int     | ✅ (PK)  |
| Title          | string  | ✅       |
| Author         | string  | ✅       |
| Publisher      | string  | ✅       |
| ISBN           | string  | ✅       |
| Classification | string  | ✅       |
| NumPages       | int     | ✅       |
| Price          | decimal | ✅       |

> The `Classification` column is what we use for category filtering (e.g. "Biography", "Self-Help", "Fiction").

---

## New Features to Build (Mission 12)

### 1. Category Filter
- Backend `GET /api/book` must accept an optional `category` query param
- If provided, filter results: `.Where(b => b.Classification == category)`
- Frontend fetches the distinct list of categories from a new endpoint: `GET /api/book/categories`
- Display category filter buttons or a dropdown in the UI
- Changing category resets `pageNum` to 1
- Page count adjusts based on filtered total

### 2. Shopping Cart (Session-Persisted via React Context)
- Use React Context (`CartContext.tsx`) to hold cart state in memory for the session
- Cart state shape:
  ```ts
  interface CartItem {
    bookId: number;
    title: string;
    price: number;
    quantity: number;
  }
  interface CartState {
    items: CartItem[];
  }
  ```
- "Add to Cart" button on each book row in `BookList.tsx`
  - If book already in cart, increment quantity
  - If new, add with quantity: 1
- Cart displays: Title, Price, Quantity, Subtotal (price × quantity), and Grand Total

### 3. Cart Page (`CartPage.tsx`)
- Shows full cart with all fields: Title, Price, Quantity, Subtotal, Total
- "Continue Shopping" button returns user to the **exact page and category** they were on when they added an item
  - Store `{ pageNum, category }` in context when "Add to Cart" is clicked
- Allow removing items from cart

### 4. Cart Summary on Book List Page (`CartSummary.tsx`)
- Small summary widget always visible on the book list page
- Shows: number of items in cart and total price
- Clicking it navigates to the cart page

### 5. Routing
Install React Router:
```bash
npm install react-router-dom
```
Routes:
- `/` → `BookList` (with `CartSummary`)
- `/cart` → `CartPage`

In `App.tsx`:
```tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
<BrowserRouter>
  <Routes>
    <Route path="/" element={<BookList />} />
    <Route path="/cart" element={<CartPage />} />
  </Routes>
</BrowserRouter>
```

---

## Backend Changes

### Updated `GET /api/book`
Accept an additional optional `category` query param:
```csharp
[HttpGet]
public IActionResult GetBooks(int pageSize = 5, int pageNum = 1, string sortBy = "title", string? category = null)
{
    var query = context.Books.AsQueryable();

    if (!string.IsNullOrEmpty(category))
        query = query.Where(b => b.Classification == category);

    var totalCount = query.Count();

    var books = query
        .OrderBy(b => b.Title)
        .Skip((pageNum - 1) * pageSize)
        .Take(pageSize)
        .ToList();

    return Ok(new { books, totalCount });
}
```

### New `GET /api/book/categories`
```csharp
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
```

---

## Frontend State

### CartContext (`src/context/CartContext.tsx`)
```ts
// Provides: cart items, addToCart, removeFromCart, lastPage info
// lastPage: { pageNum: number, category: string } — set when "Add to Cart" is clicked
```

### BookList State Hooks
```ts
const [books, setBooks] = useState<Book[]>([]);
const [pageSize, setPageSize] = useState(5);
const [pageNum, setPageNum] = useState(1);
const [totalItems, setTotalItems] = useState(0);
const [sortBy, setSortBy] = useState('title');
const [selectedCategory, setSelectedCategory] = useState('');
const [categories, setCategories] = useState<string[]>([]);
```

### Fetch with Category
```ts
fetch(`http://localhost:5000/api/book?pageSize=${pageSize}&pageNum=${pageNum}&sortBy=${sortBy}&category=${selectedCategory}`)
```

---

## Bootstrap Requirements

Use Bootstrap Grid (`container`, `row`, `col-*`) to lay out the page properly.

**Two NEW Bootstrap features (never done in class — pick two):**
Suggestions (pick any two and note them in your Learning Suite comment):
1. **Bootstrap Badges** — show item count on the cart button (`<span class="badge bg-danger">3</span>`)
2. **Bootstrap Offcanvas** — slide-out cart panel instead of separate page
3. **Bootstrap Toast** — pop-up notification when item is added to cart
4. **Bootstrap Accordion** — collapsible category filter list
5. **Bootstrap Progress Bar** — show how full the cart is
6. **Bootstrap Tooltips** — hover tips on buttons

> ⚠️ **Learning Suite Comment Required:** When submitting, add a comment naming which two Bootstrap features you used and where to find them in the code.

---

## Running the App

### Backend
```bash
cd backend
dotnet run
# Runs on http://localhost:5000
```

### Frontend
```bash
cd frontend
npm run dev
# Runs on http://localhost:3000
```

---

## Key Requirements Checklist

- [ ] Category filter buttons/dropdown on book list page
- [ ] Page numbers adjust based on selected category
- [ ] "Add to Cart" button on each book row
- [ ] Cart persists for session duration via React Context
- [ ] Cart shows: quantity, price, subtotal, total
- [ ] "Continue Shopping" returns to exact page + category user left off on
- [ ] Cart summary visible on book list page
- [ ] Full cart page at `/cart` route
- [ ] Bootstrap Grid used for layout
- [ ] Two new Bootstrap features used (and noted in Learning Suite comment)
- [ ] Public GitHub repo submitted