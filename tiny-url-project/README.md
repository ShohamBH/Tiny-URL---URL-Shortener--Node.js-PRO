# 🔗 Tiny URL - URL Shortener

A Node.js project that replicates TinyURL. A system that converts long URLs into short, easy-to-share URLs.

## 📋 Table of Contents

- [System Requirements](#-system-requirements)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Running](#-running)
- [Features](#-features)
- [Project Structure](#-project-structure)
- [API Routes](#-api-routes)
- [Security](#-security)
- [Technologies](#-technologies)

## 📦 System Requirements

- **Node.js** v14.0.0 or higher
- **npm** v6.0.0 or higher
- **MongoDB Atlas** (cloud database service)
- Modern browser (Chrome, Firefox, Safari, Edge)

## 🚀 Installation

### 1. Clone or Download the Project

```bash
git clone <repository-url>
cd tiny-url-project
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup MongoDB Atlas

1. Visit [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new account or sign in
3. Create a new Cluster (free tier available)
4. Create a database named `tiny-url-db`
5. Create a user with read/write permissions
6. Get your Connection String

### 4. Configure Environment Variables

Create a `.env` file in the root directory:

```env
# MongoDB Atlas Connection
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/tiny-url-db?retryWrites=true&w=majority

# Server Configuration
PORT=5000
BASE_URL=http://localhost:5000

# Environment
NODE_ENV=development
```

**Replace the values:**
- `<username>`: Your MongoDB Atlas username
- `<password>`: Your MongoDB user password
- `cluster0.xxxxx`: Your Cluster details

## 🏃 Running

### Development (with Hot Reload)

```bash
npm run dev
```

Server will run at: **http://localhost:5000**

### Production

```bash
npm start
```

Or

```bash
node server.js
```

## ✨ Features

### 1. URL Shortening
- **Dynamic URL**: Automatically generates a unique short code
- **Custom Alias**: Create personalized short URLs
  - Pattern: letters, numbers, underscore, hyphen
  - Example: `http://localhost:5000/my-awesome-link`

### 2. Redirect
- Automatic redirect to original URL
### 2. Redirect
- Automatic redirect to original URL
- Click count tracking
- Error handling for non-existent URLs

### 3. Statistics
- Real-time statistics page with:
  - Total URLs created
  - Total clicks
  - Average clicks
  - Detailed statistics table
  
- Real-time search and filter
- Export data to CSV

### 4. User Interface
- Modern, responsive design
- Mobile-friendly
- Beautiful gradient design
- Smooth animations

## 🏗️ Project Structure

```
tiny-url-project/
├── server.js                 # Main server file
├── package.json              # npm dependencies
├── .env                       # Environment variables (don't commit!)
│
├── config/
│   └── db.js                 # MongoDB connection
│
├── models/
│   └── Url.js                # Mongoose schema
│
├── controllers/
│   └── urlController.js      # Business logic
│
├── middleware/
│   └── validation.js         # Validation & security
│
├── routes/
│   └── urlRoutes.js          # API routes
│
└── public/
    ├── index.html            # Home page (URL shortening)
    └── stats.html            # Statistics page
```

## 🔌 API Routes

### Create Short URL

**POST** `/api/shorten`

Request:
```json
{
  "originalUrl": "https://example.com/very/long/url",
  "customAlias": "my-link"  // Optional
}
```

Response:
```json
{
  "originalUrl": "https://example.com/very/long/url",
  "shortUrl": "http://localhost:5000/abc123",
  "customAlias": "my-link",
  "clicks": 0,
  "createdAt": "2024-01-15T10:30:00.000Z",
  "message": "URL shortened successfully"
}
```

### Redirect

**GET** `/:shortUrl`

Result: Redirects to original URL + increments click count

### Get Specific URL Statistics

**GET** `/api/stats/:shortUrl`

Response:
```json
{
  "originalUrl": "https://example.com/very/long/url",
  "shortUrl": "http://localhost:5000/abc123",
  "customAlias": "my-link",
  "clicks": 5,
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T11:00:00.000Z"
}
```

### Get All URLs Statistics

**GET** `/api/stats`

Response:
```json
[
  {
    "originalUrl": "...",
    "shortUrl": "...",
    "clicks": 5,
    "createdAt": "...",
    "updatedAt": "..."
  },
  ...
]
```

## 🔒 Security

### Security Implementation

1. **Input Validation**
   - URL format validation
   - URL length validation
   - Custom alias validation

2. **Rate Limiting**
   - 30 requests per minute per IP
   - Protection against Denial of Service

3. **Sanitization**
   - Query parameter sanitization
   - XSS protection
   - Server-side validation

4. **Error Handling**
   - Mongoose error handling
   - Duplicate key error handling
   - Safe error messages

## 💾 Database Schema

### Collection: urls

```javascript
{
  _id: ObjectId,
  originalUrl: String,          // Original URL (required)
  shortUrl: String,             // Short code (required, unique)
  customAlias: String,          // Custom alias (optional, unique)
  clicks: Number,               // Click count
  createdAt: Date,              // Creation date
  updatedAt: Date               // Last update date
}
```

## 🛠️ Technologies

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Cloud database
- **Mongoose** - MongoDB ODM
- **Nodemon** - Development hot reload

### Frontend
- **HTML5** - Page structure
- **CSS3** - Styling (Gradient, Flexbox, Grid)
- **JavaScript** - Client logic
- **Fetch API** - AJAX requests

## 📊 Development Status (Agile)

### Sprint 1: Core Features ✅
- [x] Node.js project setup
- [x] MongoDB connection
- [x] URL model
- [x] Basic URL shortening
- [x] Redirect functionality

### Sprint 2: Advanced Features ✅
- [x] Custom alias support
- [x] Statistics tracking
- [x] Advanced UI
- [x] Validation middleware

### Sprint 3: Security & Production ✅
- [x] Rate limiting
- [x] Input sanitization
- [x] Error handling
- [x] CSV export
- [x] Search & filter

## 🐛 Troubleshooting

### MongoDB Connection Error
- Check the Connection String in .env
- Verify your IP is authorized in MongoDB Atlas

### Port 5000 in Use
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux
lsof -i :5000
kill -9 <PID>
```

### Custom Alias Not Working
- Ensure you only use letters, numbers, hyphens, and underscores
- Check if the alias is already taken

## 📝 License

ISC

## 👨‍💻 Contributing

To add features:

1. Create a new branch (`git checkout -b feature/your-feature`)
2. Commit changes (`git commit -m 'Add some feature'`)
3. Push to branch (`git push origin feature/your-feature`)
4. Open a Pull Request

## 📞 Contact

For questions or suggestions, please create an issue in the Repository.

---

**Last Updated:** January 2025

**Status:** Ready for use
