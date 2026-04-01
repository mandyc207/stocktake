# 📦 Stocktake - Inventory Management App

A cross-platform web application for managing inventory with barcode scanning, room organization, and quantity tracking.

## ✨ Features

- **User Authentication** - Secure account creation and login
- **Multi-room Organization** - Create and manage multiple rooms/locations
- **Barcode Scanning** - Scan barcodes using device camera or manual entry
- **Photo Upload** - Add item photos for easy reference
- **Quantity Management** - Quick +/- buttons for stock adjustment
- **Low Stock Alerts** - Visual warnings when items run low
- **Cross-platform** - Works on desktop, tablet, and mobile devices
- **Central Database** - MongoDB storage accessible from any device

## 🛠️ Technology Stack

- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Node.js + Express
- **Database**: MongoDB
- **Barcode Scanning**: html5-qrcode
- **Containerization**: Docker + Docker Compose

## 🚀 Quick Start (Local Development)

### Prerequisites
- Node.js 18+
- Docker & Docker Compose
- MongoDB (optional, can use container)

### 1. Clone and Setup

```bash
cd /home/mandy207/stocktake
```

### 2. Run with Docker Compose

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f
```

### 3. Access the App

- Frontend: http://localhost
- Backend API: http://localhost:5000

## ☁️ Cloudflare Tunnel Setup

For production deployment on your Droplet with Cloudflare Tunnel:

### 1. Build Images

```bash
docker-compose build
```

### 2. Run Containers

```bash
docker-compose up -d
```

### 3. Configure Cloudflare Tunnel

Install cloudflared on your Droplet:

```bash
# Download and install cloudflared
curl -L https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64 -o /usr/local/bin/cloudflared
chmod +x /usr/local/bin/cloudflared
```

### 4. Create Tunnel

```bash
# Login to Cloudflare
cloudflared tunnel login

# Create tunnel
cloudflared tunnel create stocktake

# Get tunnel ID (shown after creation)
TUNNEL_ID=your-tunnel-id
```

### 5. Configure DNS

```bash
# Point your domain to tunnel
cloudflared tunnel route dns $TUNNEL_ID stocktake.yourdomain.com
```

### 6. Create Tunnel Config

Create `~/.cloudflared/config.yml`:

```yaml
tunnel: $TUNNEL_ID
credentials-file: /root/.cloudflared/credentials.json

ingress:
  - hostname: stocktake.yourdomain.com
    service: http://localhost:80
  - service: http_status:404
```

### 7. Start Tunnel

```bash
# Run tunnel
cloudflared tunnel run

# Or run as service
cloudflared tunnel --config ~/.cloudflared/config.yml service install
```

Your app will be accessible at `https://stocktake.yourdomain.com`

## 📁 Project Structure

```
stocktake/
├── backend/
│   ├── src/
│   │   ├── controllers/   # Route handlers
│   │   ├── models/        # MongoDB models
│   │   ├── routes/        # API routes
│   │   ├── middleware/    # Auth middleware
│   │   ├── config/       # Database config
│   │   └── index.js      # Entry point
│   ├── uploads/          # Uploaded images
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── pages/        # Page components
│   │   ├── context/      # Auth context
│   │   ├── hooks/        # Custom hooks
│   │   └── utils/        # API utilities
│   ├── nginx.conf        # Nginx config
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
├── SPEC.md
└── README.md
```

## 🔧 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `JWT_SECRET` | Secret for JWT tokens | (change in production) |
| `MONGO_URI` | MongoDB connection string | `mongodb://mongo:27017/stocktake` |
| `PORT` | Backend server port | `5000` |

## 📱 Mobile Usage

### Camera Permission
On first use, mobile browsers will ask for camera permission to enable barcode scanning. Grant permission for full functionality.

### Photo Upload
The file input includes `capture="environment"` attribute which on mobile devices will open the camera directly for taking photos.

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile

### Rooms
- `GET /api/rooms` - List rooms
- `POST /api/rooms` - Create room
- `PUT /api/rooms/:id` - Update room
- `DELETE /api/rooms/:id` - Delete room

### Items
- `GET /api/items` - List items
- `GET /api/items/stats` - Get statistics
- `GET /api/items/barcode/:code` - Find by barcode
- `POST /api/items` - Create item
- `PUT /api/items/:id` - Update item
- `PATCH /api/items/:id/quantity` - Adjust quantity
- `DELETE /api/items/:id` - Delete item

### Upload
- `POST /api/upload` - Upload image

## 🐛 Troubleshooting

### Camera not working on mobile
- Ensure you're using HTTPS (or localhost for development)
- Check browser permissions in settings
- Try using the rear camera (environment facing)

### MongoDB connection issues
- Check container logs: `docker-compose logs mongo`
- Ensure ports are not already in use
- Verify network connectivity between containers

### Images not loading
- Check uploads directory is mounted correctly
- Verify nginx is serving static files

## 📄 License

MIT License