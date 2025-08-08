# CAB230 — Volcano REST API (Node.js / Express)

![No Usage Allowed](https://img.shields.io/badge/Usage-No%20Usage%20Allowed-red)

This is a **Node.js + Express + MySQL** REST API project developed for the **CAB230 Web Computing** unit Assessment at QUT.  
The API provides information about volcanoes, supports JWT-based authentication, and includes a `/me` endpoint for student identification.

---

## ✨ Features

- **Volcano data endpoints**  
  - `GET /countries` — List available countries.  
  - `GET /volcanoes?country=...&populatedWithin=...` — Query volcano list with optional filters.  
  - `GET /volcano/{id}` — Volcano details, including population fields for authenticated users.  

- **Authentication**  
  - `POST /user/register` — Create a new account.  
  - `POST /user/login` — Log in and receive a JWT.  

- **User profile management**  
  - `GET /user/{email}/profile` — Retrieve user profile.  
  - `PUT /user/{email}/profile` — Update user profile.  

- **Misc**  
  - `GET /me` — Returns `{ name, student_number }`.  
  - Swagger documentation available at `/`.  

---

## 📂 Project Structure

```
docs/                 # API documentation (Swagger JSON)
middleware/           # Authorization middleware
public/               # Public static assets
routes/               # API route handlers
views/                # Jade templates for basic pages
app.js                # Main Express application
bin/www               # Entry point
knexfile.js           # Knex DB config
package.json
```

---

## 🚀 Getting Started

### 1️⃣ Install dependencies
```bash
npm install
```

### 2️⃣ Configure environment

Create a `.env` file in the root directory and fill in your own values.

**Example `.env`:**
```
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=volcanoes
JWT_SECRET=change_me
```

---

### 3️⃣ Database setup

- Import `dump.sql` into your MySQL database (optional for demo data).  
- Adjust database credentials in `.env` and `knexfile.js`.

---

### 4️⃣ Run the server
```bash
npm start
```

Server will run on:  
[http://localhost:3000](http://localhost:3000)

---

## 🔑 Authentication Flow

**1. Register**
```http
POST /user/register
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "password123"
}
```

**2. Login**
```http
POST /user/login
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "password123"
}
```

**Response:**
```json
{ "token": "your_jwt_token" }
```

**3. Use JWT in protected routes**
```
Authorization: Bearer your_jwt_token
```

---

## 📜 License & Usage Restrictions

Copyright © 2025 **Zinan Guo**  
All rights reserved.  

This code is provided **for reviewing purposes only**.  
You may **not** copy, modify, or redistribute without explicit permission.
