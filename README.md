# INNOQORE Backend Server

Backend API server for INNOQORE - Innovative Digital Solutions platform.

## Tech Stack

- Node.js
- Express.js
- MongoDB (MongoDB Atlas)
- JWT Authentication
- Multer (File Uploads)

## Features

- User Authentication (Register, Login, Profile)
- Admin Authentication & Dashboard
- Internship Management (CRUD)
- Application Management
- Contact Form Submissions
- File Upload (Resumes)

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```
NODE_ENV=production
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
FRONTEND_URL=your_frontend_url
```

3. Create admin user:
```bash
node scripts/createAdmin.js
```

4. Start server:
```bash
npm start
```

## API Endpoints

- `/api/health` - Health check
- `/api/auth/*` - User authentication
- `/api/admin/*` - Admin operations
- `/api/internships/*` - Internship management
- `/api/contacts/*` - Contact management

## Environment Variables

- `NODE_ENV` - Environment (development/production)
- `PORT` - Server port (default: 5000)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - JWT secret key
- `FRONTEND_URL` - Frontend URL for CORS

## License

Copyright © 2024 INNOQORE

