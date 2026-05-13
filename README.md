# Enterprise Profile & Workflow System

This repository contains the Technical Assessment implementation for the Enterprise Profile & Workflow System.

## Project Structure

- `/frontend`: Next.js frontend application.
- `/backend`: Node.js Express server.

## Technologies Used

- **Frontend:** Next.js (App Router), React, Tailwind CSS, Axios, React Dropzone, CryptoJS
- **Backend:** Node.js, Express, PostgreSQL (pg), Multer, jsonwebtoken, bcryptjs
- **Database:** PostgreSQL

## Setup & Run

### Database
1. Ensure PostgreSQL (or pgAdmin) is installed and running locally.
2. Create a database named `pms`.
3. Open `backend/schema.sql` and run its contents in your query tool to create the tables.
4. Update `backend/.env` with your correct PostgreSQL credentials (username/password).

### Backend
```bash
cd backend
npm install
npm run start # or node server.js
```
The server will start on port 5000.

### Frontend
```bash
cd frontend
npm install
npm run dev
```
The frontend will start on port 3000.

## Workflow Implemented

- **Phase 1:** Auth portal supports Registration and Login. The frontend utilizes `crypto-js` to hash the password securely before storing it in state and sending it. Contains Lockout logic. Uploads profile pics with Instant thumbnail preview.
- **Phase 2:** Once logged in as 'Admin', navigate to `/admin` to view the administrative table with inline editing.
- **Phase 3:** Non-admin users are directed to `/shop`. 'Seller' roles can list items. Both can add items to their carts and view total calculations.
