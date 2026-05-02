# E-Commerce Application — Build Instructions

> Based on NMSC E-Commerce Application Rubrics (Total: 100 pts)
> Stack: **React (Frontend) + PHP REST API (Backend) + MySQL (Database)**

---

## Project Structure

```
ecommerce-app/
├── frontend/               # React app
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── ProductList.jsx
│   │   │   ├── ProductDetail.jsx
│   │   │   ├── Cart.jsx
│   │   │   ├── Checkout.jsx
│   │   │   ├── OrderConfirmation.jsx
│   │   │   ├── OrderTracking.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   └── admin/
│   │   │       ├── Dashboard.jsx
│   │   │       ├── ManageProducts.jsx
│   │   │       ├── ManageOrders.jsx
│   │   │       └── ManageUsers.jsx
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProductCard.jsx
│   │   │   ├── CartItem.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── CartContext.jsx
│   │   └── App.jsx
│   └── package.json
│
├── backend/                # PHP API
│   ├── config/
│   │   └── db.php
│   ├── middleware/
│   │   └── auth.php
│   ├── routes/
│   │   ├── auth.php
│   │   ├── products.php
│   │   ├── cart.php
│   │   ├── orders.php
│   │   ├── delivery.php
│   │   └── users.php
│   └── index.php
│
└── database/
    └── schema.sql
```

---

## 1. Transaction Management (25 pts)

### 1.1 Product Browsing
- Display all products from the `products` table via `GET /api/products`
- Support query params: `?category=electronics`, `?search=shirt`, `?min_price=100&max_price=500`
- Show product name, image, price, stock status, and category

### 1.2 Cart Functionality
- Implement using **React Context** (`CartContext`) + **localStorage** for guest persistence
- For logged-in users, sync cart to `cart_items` table via API
- Allow:
  - Add item: `POST /api/cart`
  - Update quantity: `PUT /api/cart/{id}`
  - Remove item: `DELETE /api/cart/{id}`

### 1.3 Cart Persistence
- Save cart to `localStorage` on every change
- On login, merge `localStorage` cart with server cart

### 1.4 Checkout Process
- Display full order summary before placing order (items, quantities, prices, subtotal, delivery address)
- `POST /api/orders` — creates the order with all items

### 1.5 Payment Method (COD)
- Only support **Cash on Delivery**
- Set `payment_method = 'COD'` in the orders table on every order creation

### 1.6 Checkout Confirmation
- Show a confirmation modal/page with:
  - Order summary
  - Selected payment: Cash on Delivery
  - "Confirm Order" button

### 1.7 Order Recording
- On confirm, save to `orders` and `order_items` tables
- Set `payment_status = 'Pending'` and `order_status = 'Pending'`

### 1.8 Order Status Handling
- Display "To Pay on Delivery" or "Pending" on the order tracking page

### 1.9 Validation
- Block checkout if delivery address fields are empty
- Show inline error messages for missing fields

### 1.10 User Feedback
- Show success message/page after order is placed: "Your order has been placed! Order #XXXX"

---

## 2. Delivery Management (20 pts)

### 2.1 Order Processing
- Orders go through statuses: `Pending → Shipped → Delivered`
- Admin/Seller updates status via `PUT /api/orders/{id}/status`

### 2.2 Shipping Information
- Checkout form collects:
  - Full Name, Phone Number, Address Line, City, Province, Postal Code
- Saved to `delivery_info` table linked to the order

### 2.3 Order Tracking
- Customer can view their orders and current status at `/orders`
- `GET /api/orders?user_id=X` — returns all orders for the user

### 2.4 Admin/Seller Control
- Admin panel at `/admin/orders`
- Dropdown to change status: Pending → Shipped → Delivered
- `PUT /api/orders/{id}/status` with `{ status: "Shipped" }`

### 2.5 Data Accuracy
- Each order row contains the `user_id` and `delivery_info_id`
- Always query delivery info by `order_id`

---

## 3. User Roles & Access Control (20 pts)

### 3.1 Role Implementation
- Three roles: `admin`, `seller`, `customer`
- Stored in `users.role` column
- React routes protected by role via `<ProtectedRoute role="admin" />`

### 3.2 Authentication System
- `POST /api/auth/register` — creates user with hashed password
- `POST /api/auth/login` — validates credentials, returns JWT
- `POST /api/auth/logout` — client deletes token

### 3.3 Authorization (RBAC)
| Route              | Admin | Seller | Customer |
|--------------------|-------|--------|----------|
| Browse Products    | ✅    | ✅     | ✅       |
| Place Orders       | ❌    | ❌     | ✅       |
| Manage Products    | ✅    | ✅     | ❌       |
| Update Order Status| ✅    | ✅     | ❌       |
| Manage Users       | ✅    | ❌     | ❌       |

### 3.4 Session Management
- Use **JWT tokens** stored in `localStorage`
- Include `Authorization: Bearer <token>` header on all API requests
- Token expires in 24 hours

### 3.5 Security Practices
- Hash passwords with `password_hash($password, PASSWORD_BCRYPT)` in PHP
- Validate JWT on every protected route using a middleware
- Sanitize all inputs to prevent SQL injection (use PDO prepared statements)

---

## 4. Inventory Management (20 pts)

### 4.1 Product CRUD
- `GET /api/products` — list all
- `POST /api/products` — create (admin/seller only)
- `PUT /api/products/{id}` — update
- `DELETE /api/products/{id}` — delete

### 4.2 Stock Tracking
- After order is placed, reduce `products.stock_quantity` for each item ordered
- Use a DB transaction to ensure atomicity

```sql
START TRANSACTION;
UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?;
INSERT INTO order_items ...;
COMMIT;
```

### 4.3 Stock Validation
- Before placing order: check `stock_quantity >= requested_quantity`
- Return error `400` if stock is insufficient
- Show "Only X items left" or "Out of Stock" in UI

### 4.4 Availability Display
- If `stock_quantity > 0` → show "In Stock"
- If `stock_quantity = 0` → show "Out of Stock" and disable Add to Cart button

### 4.5 Real-Time Updates
- After any stock change, refetch product list from API
- Use React state updates to reflect changes immediately in UI

---

## 5. Deployment & Hosting (10 pts)

### 5.1 Web Deployment
- Deploy React frontend to **Vercel** or **Netlify**
- Set environment variable: `VITE_API_URL=https://your-backend.com/api`

### 5.2 Mobile Compatibility
- Use **Tailwind CSS** for responsive design
- Test on mobile (375px), tablet (768px), desktop (1280px)
- Use hamburger menu for mobile navigation

### 5.3 API Hosting
- Deploy PHP backend to **Railway**, **Render**, or **InfinityFree**
- Set CORS headers in PHP:
```php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
```

### 5.4 System Reliability
- Use environment variables for DB credentials (never hardcode)
- Add basic error logging in PHP (`error_log()`)

---

## 6. UI/UX Design & Responsiveness (5 pts)

- Use a consistent color scheme (primary + accent + neutral)
- Navigation bar with: Logo, Categories, Search bar, Cart icon, Login/Profile
- Use loading spinners when fetching data
- Toast notifications for success/error actions
- Use Tailwind CSS utility classes for all styling
- Ensure all pages work on mobile

---

## 7. Code Quality & Organization (5 pts)

- Follow this naming convention:
  - Components: `PascalCase.jsx`
  - Utilities/helpers: `camelCase.js`
  - PHP files: `snake_case.php`
- Each PHP route file handles one resource only
- Reuse components: `ProductCard`, `CartItem`, `Button`, `Modal`
- Add comments above functions explaining what they do
- Use `.env` files for config (never commit secrets)

---

## 8. Error Handling & Validation (5 pts)

### Frontend
- Validate all form fields before submit (required, min length, valid phone/email)
- Show field-level error messages in red below each input
- Display toast/alert for API errors

### Backend (PHP)
- Wrap all DB operations in try/catch
- Return proper HTTP status codes:
  - `200` OK, `201` Created, `400` Bad Request, `401` Unauthorized, `403` Forbidden, `404` Not Found, `500` Server Error
- Return consistent JSON error format:
```json
{ "success": false, "message": "Insufficient stock for product X" }
```

### Edge Cases to Handle
- Empty cart on checkout → redirect to cart
- Out-of-stock item added to cart → show error
- Expired JWT → redirect to login
- Invalid order ID → return 404
- Duplicate registration email → return 400

---

## API Endpoint Reference

| Method | Endpoint                        | Auth     | Description                  |
|--------|---------------------------------|----------|------------------------------|
| POST   | /api/auth/register              | None     | Register new user            |
| POST   | /api/auth/login                 | None     | Login, returns JWT           |
| GET    | /api/products                   | None     | List products (with filters) |
| GET    | /api/products/{id}              | None     | Get single product           |
| POST   | /api/products                   | Admin/Seller | Create product           |
| PUT    | /api/products/{id}              | Admin/Seller | Update product           |
| DELETE | /api/products/{id}              | Admin    | Delete product               |
| GET    | /api/cart                       | Customer | Get user's cart              |
| POST   | /api/cart                       | Customer | Add item to cart             |
| PUT    | /api/cart/{id}                  | Customer | Update cart item qty         |
| DELETE | /api/cart/{id}                  | Customer | Remove cart item             |
| POST   | /api/orders                     | Customer | Place order                  |
| GET    | /api/orders                     | Customer | Get own orders               |
| GET    | /api/orders/{id}                | Auth     | Get single order             |
| PUT    | /api/orders/{id}/status         | Admin/Seller | Update order status      |
| GET    | /api/users                      | Admin    | List all users               |

---

## Grading Checklist

- [ ] Products load with category/search/filter
- [ ] Cart adds, updates, removes items and persists
- [ ] Checkout shows summary and COD option
- [ ] Order is saved with status "Pending" and payment "COD"
- [ ] Admin can update order status (Pending → Shipped → Delivered)
- [ ] Login/Register works with hashed passwords
- [ ] JWT is used for protected routes
- [ ] Admin/Seller can do full CRUD on products
- [ ] Stock decreases after purchase and validates availability
- [ ] App is deployed and accessible online
- [ ] UI is responsive on mobile
- [ ] All forms validate inputs and show error messages
