# BAMS 2.0 - Study Hub

BAMS 2.0 is a modern full-stack web application designed for students and administrators. It features a Next.js frontend, an Express backend, and a MongoDB database.

---

## 🚀 Project Structure

* **`frontend/`**: The client-side application built with Next.js, React, and Tailwind CSS.
* **`backend/`**: The REST API built with Express, Node.js, and TypeScript, connected to MongoDB.

---

## 🛠️ How to Run the Application Locally

### 1. Prerequisites
Ensure you have the following installed on your machine:
* [Node.js](https://nodejs.org/) (v18 or higher recommended)
* [npm](https://www.npmjs.com/)

### 2. Running the Backend Server
Navigate to the `backend` folder, install dependencies, and start the development server:
```bash
cd backend
npm install
npm run dev
```
* The backend will run on **[http://localhost:5001](http://localhost:5001)**.
* Make sure your `.env` file is set up inside the `backend/` directory.

### 3. Running the Frontend
Navigate to the `frontend` folder, install dependencies, and start the Next.js development server:
```bash
cd frontend
npm install
npm run dev
```
* The frontend will run on **[http://localhost:3000](http://localhost:3000)**.

---

## 🔒 Default Credentials (Seeded Admin)

Use these credentials to log in as an administrator:
* **Email:** `admin@bamsstudyhub.com`
* **Password:** `admin123`
