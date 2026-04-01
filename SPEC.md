# Stocktake App - Specification Document

## 1. Project Overview

**Project Name:** Stocktake  
**Type:** Full-stack Web Application  
**Core Functionality:** A cross-platform inventory management app with barcode scanning, room management, and quantity tracking  
**Target Users:** Small businesses, warehouse managers, home inventory managers

---

## 2. Technology Stack

### Backend
- **Runtime:** Node.js 18+
- **Framework:** Express.js
- **Database:** MongoDB (central server storage)
- **Authentication:** JWT (JSON Web Tokens)
- **File Storage:** Local filesystem with multer
- **Barcode Library:** jsbarcode (for generating), html5-qrcode (for scanning)

### Frontend
- **Framework:** React 18 with Vite
- **Styling:** Tailwind CSS
- **Routing:** React Router v6
- **Barcode Scanning:** html5-qrcode
- **HTTP Client:** Axios

### DevOps
- **Containerization:** Docker & Docker Compose
- **Deployment Target:** Droplet with Portainer, Cloudflare Tunnel

---

## 3. UI/UX Specification

### Color Palette
- **Primary:** `#0F172A` (Slate 900 - Dark navy)
- **Secondary:** `#3B82F6` (Blue 500 - Primary action)
- **Accent:** `#10B981` (Emerald 500 - Success/increase)
- **Warning:** `#F59E0B` (Amber 500 - Low stock)
- **Danger:** `#EF4444` (Red 500 - Delete/decrease)
- **Background:** `#F8FAFC` (Slate 50)
- **Surface:** `#FFFFFF` (White)
- **Text Primary:** `#1E293B` (Slate 800)
- **Text Secondary:** `#64748B` (Slate 500)

### Typography
- **Font Family:** Inter (Google Fonts)
- **Headings:** 600-700 weight
- **Body:** 400-500 weight
- **Sizes:**
  - H1: 2rem (32px)
  - H2: 1.5rem (24px)
  - H3: 1.25rem (20px)
  - Body: 1rem (16px)
  - Small: 0.875rem (14px)

### Responsive Breakpoints
- **Mobile:** < 640px
- **Tablet:** 640px - 1024px
- **Desktop:** > 1024px

### Layout Structure

#### Mobile Layout
- Bottom navigation bar with 4 tabs: Dashboard, Rooms, Scan, Settings
- Full-width cards for items
- Large touch targets (min 44px)

#### Desktop Layout
- Sidebar navigation (240px width)
- Main content area with max-width 1200px
- Grid layout for items (3-4 columns)

### Components

#### Authentication Pages
- Login form with email/password
- Register form with email/password/confirm password
- Clean centered card layout
- Show/hide password toggle

#### Dashboard
- Welcome header with user name
- Quick stats cards (total items, low stock alerts, rooms count)
- Recent activity list
- Quick action buttons

#### Room Management
- Room list with icon, name, item count
- Add room modal with name and icon selector
- Edit/delete room options
- Room detail view with item grid

#### Inventory Items
- Card view with item image, name, barcode, quantity
- Large +/- buttons for quantity adjustment
- Stock level indicator (green/yellow/red)
- Click to view/edit item details

#### Barcode Scanner
- Full-screen camera view on mobile
- Modal scanner on desktop
- Scan result toast notification
- Quick add to inventory option

#### Item Form
- Barcode input/scan field
- Item name input
- Quantity input with +/- buttons
- Photo upload area (drag & drop or camera)
- Category selector
- Min stock threshold input

### Animations
- Page transitions: fade (200ms)
- Button hover: scale(1.02) with 150ms
- Card entrance: slide-up with stagger
- Quantity change: pulse animation on number
- Scanner: scanning line animation

---

## 4. Functionality Specification

### Authentication
- Register with email and password (min 6 chars)
- Login with email/password
- JWT token stored in localStorage
- Auto-logout on token expiration
- Password reset functionality (future)

### Room Management
- Create room with name and optional icon
- Edit room name/icon
- Delete room (with confirmation, moves items to "Unassigned")
- View all items in a room

### Inventory Management
- **Add Item:**
  - Scan barcode or enter manually
  - Upload photo (camera or file)
  - Set name, quantity, category, min stock threshold
- **Edit Item:**
  - Update all fields
  - Replace photo
- **Delete Item:**
  - Soft delete with confirmation
- **Quantity Adjustment:**
  - + button: increment by 1
  - - button: decrement by 1 (min 0)
  - Direct input for bulk adjustment

### Barcode Scanning
- Request camera permission on mobile
- Support back/front camera
- Auto-detect barcodes (EAN-13, UPC-A, Code128, etc.)
- Show scanned code in input field
- Link to existing item or create new

### Stock Alerts
- Low stock threshold per item
- Dashboard warning for items below threshold
- Visual indicator (red) on low stock items

### Data Sync
- Central MongoDB for all data
- Real-time sync across devices
- Offline indicator when connection lost

---

## 5. API Endpoints

### Auth
- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Rooms
- `GET /api/rooms` - List all rooms
- `POST /api/rooms` - Create room
- `PUT /api/rooms/:id` - Update room
- `DELETE /api/rooms/:id` - Delete room

### Items
- `GET /api/items` - List all items (with room filter)
- `POST /api/items` - Create item
- `PUT /api/items/:id` - Update item
- `DELETE /api/items/:id` - Delete item
- `PATCH /api/items/:id/quantity` - Adjust quantity
- `GET /api/items/barcode/:code` - Find by barcode

### Upload
- `POST /api/upload` - Upload image

---

## 6. Database Schema

### User
```javascript
{
  _id: ObjectId,
  email: String (unique),
  password: String (hashed),
  name: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Room
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  name: String,
  icon: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Item
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  roomId: ObjectId (ref: Room),
  barcode: String,
  name: String,
  quantity: Number,
  imageUrl: String,
  category: String,
  minStock: Number (default: 5),
  createdAt: Date,
  updatedAt: Date
}
```

---

## 7. Docker Configuration

### Services
1. **mongo** - MongoDB database
2. **backend** - Node.js Express API
3. **frontend** - React Vite app (nginx)

### Ports
- MongoDB: 27017
- Backend: 5000
- Frontend: 80 (nginx)

---

## 8. Cloudflare Tunnel Configuration

- Tunnel name: stocktake
- Backend service: frontend:80
- Optional: /api -> backend:5000

---

## 9. Acceptance Criteria

1. ✅ User can register and login
2. ✅ Responsive design works on mobile and desktop
3. ✅ User can create, edit, delete rooms
4. ✅ Barcode scanner works on mobile (camera permission)
5. ✅ User can add items with photo upload
6. ✅ Quantity can be adjusted with +/- buttons
7. ✅ Low stock items show warning
8. ✅ Data persists in MongoDB (central server)
9. ✅ Docker containers run successfully
10. ✅ App accessible via Cloudflare tunnel