# Campus Lost & Found

A modern, full-stack web application for finding and reporting lost and found items on campus. Built with React, Node.js, and MongoDB.

**Status:** ✅ Production Ready  
**Demo:** http://localhost:5174

---

## Quick Navigation

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Screenshots](#-screenshots)
- [Quick Start](#-quick-start)
- [Installation](#-installation--setup)
- [Usage Guide](#-usage-guide)
- [API Reference](#-api-documentation)
- [Project Structure](#-project-structure)
- [Troubleshooting](#-troubleshooting)

---

## ✨ Features

### Core Functionality
- Report Lost & Found items with photos
- Smart matching algorithm for items
- Secure user authentication with JWT
- Search and filter items by name/category
- Dashboard with statistics and recent activity
- Real-time toast notifications
- Fully responsive design

### Security
- Password hashing with bcryptjs (12 rounds)
- JWT authentication (7-day tokens)
- CORS protection
- Security headers (XSS, HSTS, CSP)
- Input validation & sanitization

---

## 🛠 Tech Stack

### Frontend
- React 18 - UI framework
- Vite 5.4 - Build tool
- Axios 1.14 - HTTP client
- Context API - State management

### Backend
- Node.js v22 - Runtime
- Express 5.2 - Web framework
- Mongoose 9.3 - MongoDB ODM
- JWT - Authentication
- Multer - File uploads

### Database
- MongoDB Atlas - Cloud database
- Collections: users, items
- Indexes for fast search

---

## 📸 Screenshots

This section showcases the key features and user interface of the Campus Lost & Found application.

### Authentication

#### Sign In Page
![Login Page](screenshorts/Sign-in.png)
- College ID login
- Secure password authentication
- Link to registration for new users

#### Registration Page
![Register Page](screenshorts/Register.png)
- College ID verification
- User information collection
- Email validation
- Secure password creation

### Main Dashboard

#### Dashboard Overview
![Dashboard](screenshorts/Dashboard.png)
- Real-time statistics (lost items, found items, matches)
- Recent activity feed
- Quick access to report forms
- User profile information
- Navigation sidebar

### Item Reporting

#### Report Lost Item
![Report Lost](screenshorts/Lost_Report.png)
- Item name and description
- Category selection
- Location details
- Date reported
- Photo upload with preview
- Form validation

#### Report Found Item
![Report Found](screenshorts/Found_Report.png)
- Item details collection
- Location where item was found
- Upload found item photo
- Detailed description for matching

### Browse Items

#### Lost Items List
![Lost Items](screenshorts/Lost_Item.png)
- Grid view of all lost items
- Search functionality
- Filter by category
- Item cards with images
- Reporter contact information
- View full details modal

#### Found Items List
![Found Items](screenshorts/Found_Item.png)
- Browse all found items
- Advanced search and filters
- Item preview cards
- Quick view modal
- Match suggestions


## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (free)
- Git

### Terminal 1: Backend
```bash
cd Backend
npm install
npm start
# Output: ✅ Server is running on http://localhost:5000
```

### Terminal 2: Frontend
```bash
cd Frontend
npm install
npm run dev
# Output: ➜ Local: http://localhost:5174
```

### Open Browser
```
http://localhost:5174
```

### Test Registration
1. Click "Register" tab
2. Fill form with:
   - College ID: `CS2025001`
   - Name: `John Doe`
   - Email: `john@college.edu`
   - Password: `test123`
3. Click "Create Account"
4. ✅ Redirects to dashboard

---

## 📦 Installation & Setup

### Step 1: Clone Repository
```bash
git clone <repository-url>
cd "Lost Found - Copy"
```

### Step 2: Backend Configuration

```bash
cd Backend
npm install
```

Create `.env` file:
```env
# MongoDB
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/LOST&FOUND

# JWT
JWT_SECRET=your-secret-key-here-min-32-characters

# Server
PORT=5000
NODE_ENV=development
CLIENT_URLS=http://localhost:5173,http://localhost:5174,http://localhost:3000

# File Upload (Optional)
PRIVATE_KEY=your_imagekit_private_key
PUBLIC_KEY=your_imagekit_public_key
URL_ENDPOINT=https://ik.imagekit.io/your_endpoint
```

### Step 3: Frontend Configuration

```bash
cd ../Frontend
npm install
# Ready to go - uses default Vite config
```

### Step 4: Start Both Servers

**Terminal 1 (Backend):**
```bash
cd Backend
npm start
```

**Terminal 2 (Frontend):**
```bash
cd Frontend
npm run dev
```

Both should start without errors. Check console output for URLs.

---

## 📖 Usage Guide

### Register New Account
1. Click "Register" tab on auth page
2. Enter college ID, name, email, password
3. Click "Create Account"
4. Automatically logged in to dashboard

### Log In
1. Click "Sign In" tab
2. Enter college ID and password
3. Click "Sign In"

### Report Lost Item
1. Click "Report Lost" in sidebar
2. Fill form: name, description, category, location, date
3. Upload item photo (drag/drop or click)
4. Click "Report Item"
5. Item appears in "Lost Items" list

### Report Found Item
1. Click "Report Found" in sidebar
2. Fill form with item details
3. Upload photo
4. Click "Report Item"
5. Item appears in "Found Items" list

### View Items & Matches
- **Lost Items**: Browse all reported lost items with search
- **Found Items**: Browse all reported found items
- **Matches**: See potential matches between lost and found items
- **Dashboard**: View statistics and recent activity

### Item Details
- Click any item card to view full details
- See location, date, reporter contact info
- Modal shows large image and description

---

## API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication

#### Register
```http
POST /auth/register
Content-Type: application/json

{
  "collegeId": "CS2025001",
  "name": "John Doe",
  "email": "john@college.edu",
  "password": "test123",
  "department": "Computer Science"
}

Response: 201
{
  "success": true,
  "message": "Registration successful!",
  "token": "eyJhbGc...",
  "user": { id, collegeId, name, email, department }
}
```

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "collegeId": "CS2025001",
  "password": "test123"
}

Response: 200
{
  "success": true,
  "message": "Login successful!",
  "token": "eyJhbGc...",
  "user": { ... }
}
```

#### Logout
```http
POST /auth/logout
Authorization: Bearer <token>

Response: 200
{
  "success": true,
  "message": "Logged out successfully"
}
```

### Items

#### Get Lost Items
```http
GET /items/lost
Authorization: Bearer <token>

Response: 200
[
  {
    "_id": "...",
    "name": "Wallet",
    "description": "Black leather",
    "location": "CS Building",
    "dateReported": "2026-04-03",
    "category": "Accessories",
    "reportedBy": { name, email, collegeId }
  }
]
```

#### Get Found Items
```http
GET /items/found
Authorization: Bearer <token>

Response: 200 [ ... ]
```

#### Report Lost Item
```http
POST /items/lost
Authorization: Bearer <token>
Content-Type: multipart/form-data

FormData:
- name: string
- description: string
- category: string
- location: string
- dateReported: date
- photo: file

Response: 201 { success, item }
```

#### Get Matches
```http
GET /items/matches
Authorization: Bearer <token>

Response: 200 [ { lost, found, similarity } ]
```

#### Resolve Match
```http
PATCH /items/:id/resolve
Authorization: Bearer <token>

Response: 200 { success }
```

#### Health Check
```http
GET /health

Response: 200
{
  "success": true,
  "message": "Lost & Found API is running"
}
```

---

## 📁 Project Structure

```
campus-lost-and-found/
│
├── 📄 README.md                    # Main project documentation
├── 📄 DEPLOYMENT_GUIDE.md          # Git & GitHub deployment guide
├── 📄 .gitignore                   # Files excluded from version control
│
├── 📦 Backend/                     # Node.js Express backend
│   ├── src/
│   │   ├── 📄 app.js               # Express app setup & middleware configuration
│   │   ├── 📄 server.js            # Server entry point & startup logic
│   │   │
│   │   ├── 📁 config/
│   │   │   └── 📄 db.js            # MongoDB connection configuration
│   │   │
│   │   ├── 📁 controllers/         # Business logic & request handlers
│   │   │   ├── 📄 auth.controller.js     # Authentication logic (register, login, logout)
│   │   │   └── 📄 item.controller.js     # Item management logic
│   │   │
│   │   ├── 📁 middlewares/         # Custom middleware functions
│   │   │   ├── 📄 auth.middleware.js     # JWT token verification
│   │   │   └── 📄 upload.middleware.js   # File upload configuration (Multer)
│   │   │
│   │   ├── 📁 models/              # Mongoose database schemas
│   │   │   ├── 📄 user.model.js    # User schema & validations
│   │   │   └── 📄 item.model.js    # Item (lost/found) schema
│   │   │
│   │   ├── 📁 routes/              # API endpoint definitions
│   │   │   ├── 📄 auth.routes.js   # Authentication routes (/api/auth/*)
│   │   │   └── 📄 item.routes.js   # Item routes (/api/items/*)
│   │   │
│   │   └── 📁 services/            # Utility & external services
│   │       └── 📄 storage.service.js    # File storage management
│   │
│   ├── 📁 uploads/                 # Directory for uploaded item photos
│   ├── 📄 package.json             # Backend dependencies & scripts
│   ├── 📄 .env                     # Environment variables (MongoDB, JWT secret, etc.)
│   └── 📄 README.md                # Backend-specific documentation
│
├── 📦 Frontend/                    # React + Vite frontend
│   ├── index.html                  # HTML entry point
│   ├── vite.config.js              # Vite build configuration
│   │
│   ├── src/
│   │   ├── 📄 main.jsx             # React app entry point
│   │   ├── 📄 App.jsx              # Root React component
│   │   │
│   │   ├── 📁 components/          # Reusable UI components
│   │   │   ├── 📄 ItemCard.jsx         # Item display card
│   │   │   ├── 📄 ItemModal.jsx       # Item details modal
│   │   │   ├── 📄 Navbar.jsx          # Navigation bar
│   │   │   ├── 📄 Spinner.jsx         # Loading spinner
│   │   │   └── 📄 ToastContext.jsx    # Notification system
│   │   │
│   │   ├── 📁 context/             # React Context (State Management)
│   │   │   └── 📄 AuthContext.jsx  # Authentication state & user info
│   │   │
│   │   ├── 📁 layout/              # Page layout components
│   │   │   └── 📄 AppLayout.jsx    # Main app layout wrapper
│   │   │
│   │   ├── 📁 pages/               # Page components (routes)
│   │   │   ├── 📄 AuthPage.jsx       # Login/Register page
│   │   │   ├── 📄 Dashboard.jsx      # Dashboard with statistics
│   │   │   ├── 📄 LostItems.jsx      # Browse lost items
│   │   │   ├── 📄 FoundItems.jsx     # Browse found items
│   │   │   ├── 📄 Matches.jsx        # View matched items
│   │   │   ├── 📄 ReportLost.jsx     # Report lost item form
│   │   │   ├── 📄 ReportFound.jsx    # Report found item form
│   │   │   ├── 📄 Login.jsx          # Login component
│   │   │   └── 📄 Register.jsx       # Registration component
│   │   │
│   │   ├── 📁 services/            # API & utility services
│   │   │   └── 📄 api.js           # Axios configuration & API calls
│   │   │
│   │   ├── 📁 styles/              # Global CSS styling
│   │   │   └── 📄 global.css       # Global styles & theme
│   │   │
│   │   └── 📄 eslint.config.js     # ESLint configuration
│   │
│   ├── 📄 package.json             # Frontend dependencies & scripts
│   └── 📄 README.md                # Frontend-specific documentation
```

### Folder Structure Breakdown

| Folder | Purpose | Key Files |
|--------|---------|----------|
| **Backend** | Node.js + Express REST API | `app.js`, `server.js`, controllers, models, routes |
| **Frontend** | React + Vite UI application | React components, pages, services, styles |
| **Backend/src/config** | Database configuration | MongoDB connection setup |
| **Backend/src/controllers** | Business logic | Authentication & item management logic |
| **Backend/src/middlewares** | Custom middleware | JWT verification, file uploads |
| **Backend/src/models** | Database schemas | User and Item Mongoose schemas |
| **Backend/src/routes** | API endpoints | `/api/auth/*` and `/api/items/*` routes |
| **Frontend/src/components** | Reusable components | UI building blocks (cards, modals, etc.) |
| **Frontend/src/context** | State management | Authentication and user session state |
| **Frontend/src/pages** | Page components | Different application pages/routes |
| **Frontend/src/services** | API integration | Axios client for backend communication |

---

## Troubleshooting

### Backend Won't Start

**Error: "Cannot find module 'mongoose'"**
```bash
cd Backend
npm install
npm start
```

**Error: "MongoDB connection failed"**
- Check MONGO_URI in .env
- Verify MongoDB Atlas credentials
- Check IP whitelist in Atlas dashboard

**Error: "Port 5000 in use"**
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux
lsof -i :5000
kill -9 <PID>
```

### Frontend Won't Start

**Error: "Port 5174 in use"**
```bash
cd Frontend
npm run dev
# Will automatically try 5175, 5176, etc.
```

**Error: "Cannot find module 'react'"**
```bash
cd Frontend
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### Registration Fails

**Error: "Email already registered"**
- Use a different email address
- Or clear MongoDB collection if testing

**Error: "500 Server Error"**
- Check backend console for specific error
- Verify all .env variables are set
- Check MongoDB connection status

### CORS Errors

**Error: "CORS error" in browser console**
- Frontend URL must be in CLIENT_URLS in .env
- Check frontend is running on allowed port
- Restart backend after changing .env

### Image Upload Fails

**Error: "File size exceeds limit"**
- Images must be under 5MB
- Compress image and try again

**Error: "Invalid file type"**
- Only jpeg, jpg, png, gif, webp allowed
- Convert image and try again

---

## Error Codes

| Status | Meaning | Solution |
|--------|---------|----------|
| 201 | Created | Successful registration/item creation |
| 200 | OK | Request successful |
| 400 | Bad Request | Check form data for missing/invalid fields |
| 409 | Conflict | Email/College ID already registered |
| 401 | Unauthorized | Token invalid/expired, login again |
| 500 | Server Error | Check backend logs and .env |

---

## Testing

### Test Registration with curl
```bash
$body = @{
  collegeId="CS2025001"
  name="Test User"
  email="test@college.edu"
  password="test123"
  department="CS"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:5000/api/auth/register" `
  -Method Post `
  -Body $body `
  -ContentType "application/json"
```

### Test in Browser Console
```javascript
fetch('/api/auth/register', {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({
    collegeId: 'CS2025001',
    name: 'Test',
    email: 'test@test.edu',
    password: 'test123'
  })
})
.then(r => r.json())
.then(d => console.log(d))
```

---

## Performance Metrics

| Operation | Expected Time |
|-----------|---------------|
| Registration | < 500ms |
| Login | < 300ms |
| Get Items | < 500ms |
| Upload Image | < 1s |
| Health Check | < 100ms |

---

## Deployment Checklist

- [ ] Set NODE_ENV=production in Backend .env
- [ ] Use production MongoDB URI
- [ ] Generate strong JWT_SECRET
- [ ] Configure CORS for production domain
- [ ] Set IMAGE_KIT credentials
- [ ] Test all endpoints in production
- [ ] Set up monitoring/logging
- [ ] Enable HTTPS
- [ ] Test registration flow
- [ ] Backup database

---

## Environment Variables Reference

### Backend .env

| Variable | Purpose | Example |
|----------|---------|---------|
| MONGO_URI | MongoDB connection | mongodb+srv://user:pass@cluster.mongodb.net/db |
| JWT_SECRET | JWT signing key | 64+ random characters |
| PORT | Server port | 5000 |
| NODE_ENV | Environment | development or production |
| CLIENT_URLS | Allowed CORS origins | http://localhost:5173,http://localhost:5174 |
| PRIVATE_KEY | ImageKit private key | private_xxx |
| PUBLIC_KEY | ImageKit public key | public_xxx |
| URL_ENDPOINT | ImageKit endpoint | https://ik.imagekit.io/xxx |

---

## Support & Documentation

- **API Issues**: Check backend console logs
- **UI Issues**: Check browser DevTools (F12)
- **Database Issues**: Check MongoDB Atlas dashboard
- **Build Issues**: Clear node_modules and reinstall

---

## Version History

**v1.0.0** (April 4, 2026)
- ✅ Initial release
- ✅ Core features implemented
- ✅ Security hardened
- ✅ Documentation complete

---

**Happy searching!** 🔍

*Last Updated: April 4, 2026*
