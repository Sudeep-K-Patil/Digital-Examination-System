# Online Examination System

## Overview
A complete web-based online examination system with:
- student registration and login
- admin exam/question management
- timed online exams
- automatic evaluation and instant results
- MongoDB data storage

## Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy environment variables:
   ```bash
   copy .env.example .env
   ```
3. Start MongoDB locally or configure `MONGO_URI` in `.env`.
4. Run the server:
   ```bash
   npm start
   ```
5. Open `http://localhost:4000`

## Default Admin
- Email: `admin@admin.com`
- Password: `admin123`

## Project Structure
- `server.js` - Express server and static site host
- `models/` - Mongoose models for users, exams, questions, results
- `routes/` - API endpoints
- `public/` - frontend static pages and client-side JavaScript

## Notes
- Use the admin portal to create exams and questions.
- Students can register, login, take exams, and view results.
