# Node.js + MongoDB Registration, Login & Dashboard

A beginner-friendly authentication project built with Node.js, Express, MongoDB, Mongoose and EJS.

## Features

- User registration
- Login and logout
- Password hashing with bcrypt
- MongoDB user storage
- MongoDB-backed sessions
- Protected dashboard route
- Basic form validation
- Login/register rate limiting
- Helmet security headers
- Responsive layout

## Requirements

- Node.js 18 or newer
- MongoDB Community Server running locally, or a MongoDB Atlas connection string
- npm

## 1. Install dependencies

```bash
npm install
```

## 2. Configure environment variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Edit `.env` and set a strong `SESSION_SECRET`. For local MongoDB, the default URI is:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/auth_dashboard
```

Never commit `.env` to GitHub.

## 3. Start MongoDB

If MongoDB is installed as a Linux service:

```bash
sudo systemctl start mongod
sudo systemctl status mongod
```

If you use MongoDB Atlas, put your Atlas connection string in `MONGODB_URI`.

## 4. Run the application

Development mode:

```bash
npm run dev
```

Normal mode:

```bash
npm start
```

Open http://localhost:3000

## 5. Test the application

1. Open `/register` and create an account.
2. You should be redirected to `/dashboard`.
3. Click Logout.
4. Log in using the account you created.
5. Try opening `/dashboard` in a logged-out browser session; it should redirect to `/login`.

## Main routes

| Method | Route | Purpose |
|---|---|---|
| GET | `/register` | Registration form |
| POST | `/register` | Create account |
| GET | `/login` | Login form |
| POST | `/login` | Authenticate user |
| POST | `/logout` | End session |
| GET | `/dashboard` | Protected dashboard |

## Project structure

```text
node-mongodb-auth-dashboard/
├── public/css/styles.css
├── src/
│   ├── middleware/requireAuth.js
│   ├── models/User.js
│   ├── routes/authRoutes.js
│   ├── routes/dashboardRoutes.js
│   └── views/
│       ├── partials/
│       ├── register.ejs
│       ├── login.ejs
│       ├── dashboard.ejs
│       ├── 404.ejs
│       └── error.ejs
├── .env.example
├── .gitignore
├── package.json
└── server.js
```

## Security notes

This is a learning starter, not a complete production authentication system. Before production use, add CSRF protection, email verification, password reset, stronger validation, audit logging, secure deployment configuration and monitoring. Use HTTPS in production. Set `NODE_ENV=production` when deployed behind correctly configured HTTPS.
