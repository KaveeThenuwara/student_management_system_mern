# 🎓 Student Management System (MERN + TypeScript)

A modern **Student Management System / Learning Management System (LMS)** built with the **MERN Stack (MongoDB, Express.js, React, Node.js)** and **TypeScript**. This platform is designed to streamline academic operations, automate administrative tasks, and provide a scalable solution for educational institutions.

---

## 🚀 Features

### 🔐 Authentication & Authorization

* JWT-based Authentication
* Role-Based Access Control (Admin, Teacher, Student)
* Secure Password Hashing with bcryptjs
* Protected Routes & Middleware

### 👨‍🎓 Student Management

* Student Registration & Profiles
* Student Search & Filtering
* Academic Record Management
* Student Performance Tracking

### 📚 Academic & Course Management

* Course Creation & Management
* Subject Management
* Class Scheduling
* Academic Year & Semester Tracking

### 📝 Assignment Management

* Create & Manage Assignments
* Assignment Submission Tracking
* File Upload Support
* Assignment Evaluation Workflow

### 🤖 AI-Powered Features

* Google Generative AI Integration
* Smart Content Assistance
* Automated Academic Suggestions
* AI-Based Student Support Features

### 📢 Notice & Announcement System

* Create Announcements
* Department-Specific Notices
* Real-Time Notifications
* Important Updates Distribution

### 📊 Reports & Analytics

* Student Performance Reports
* Academic Statistics
* Dynamic Dashboard Insights
* Visual Charts & Graphs

### 📄 Export Support

* PDF Report Generation
* Excel Data Export
* Printable Documents

### ☁️ File Management

* Cloudinary Integration
* Image Upload & Management
* Document Storage Support

### 📧 Communication System

* Email Notifications
* Automated Alerts
* Nodemailer Integration

### 🔄 Real-Time Features

* Socket.IO Integration
* Instant Notifications
* Live Updates

### 🛡️ Security Features

* Helmet Security Middleware
* CORS Protection
* Input Validation using Zod
* Secure API Architecture

---

# 🛠️ Technology Stack

## Frontend

* React 19
* TypeScript
* Vite
* Tailwind CSS
* Redux Toolkit
* React Router
* React Hook Form
* Zod
* Axios
* Recharts
* Framer Motion
* Socket.IO Client

## Backend

* Node.js
* Express.js
* TypeScript
* MongoDB
* Mongoose
* JWT
* bcryptjs
* Nodemailer
* Multer
* Cloudinary
* Socket.IO
* PDFKit
* ExcelJS
* Google Generative AI

---

# 📁 Project Structure

```bash
student-management-system/
│
├── backend/
│   ├── src/
│   ├── package.json
│   ├── tsconfig.json
│   └── Dockerfile
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── vite.config.ts
│   └── Dockerfile
│
├── .gitignore
├── README.md
└── docker-compose.yml
```

---

# ⚙️ Installation & Setup

## 1️⃣ Clone Repository

```bash
git clone https://github.com/your-username/student-management-system.git

cd student-management-system
```

---

## 2️⃣ Backend Setup

```bash
cd backend
npm install
```

### Create `.env`

```env
PORT=5003

MONGODB_URI=your_mongodb_connection

JWT_SECRET=your_jwt_secret

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password

GOOGLE_API_KEY=your_google_ai_api_key
```

### Run Backend

```bash
npm run dev
```

---

## 3️⃣ Frontend Setup

```bash
cd frontend

npm install

npm run dev
```

Frontend will run on:

```bash
http://localhost:5173
```

Backend will run on:

```bash
http://localhost:5003
```

---

# 🌐 API Endpoints

| Endpoint           | Description           |
| ------------------ | --------------------- |
| `/api/auth`        | Authentication        |
| `/api/students`    | Student Management    |
| `/api/academic`    | Academic Management   |
| `/api/courses`     | Course Management     |
| `/api/assignments` | Assignment Management |
| `/api/notices`     | Notice Management     |
| `/api/reports`     | Reports Generation    |
| `/api/ai`          | AI Services           |
| `/health`          | Health Check          |

---

# 🐳 Docker Support

## Build Images

```bash
docker build -t sms-backend ./backend

docker build -t sms-frontend ./frontend
```

## Run Containers

```bash
docker compose up -d
```

---

# 📊 System Modules

* Authentication Module
* Student Management Module
* Academic Management Module
* Course Management Module
* Assignment Management Module
* Notice & Announcement Module
* AI Assistance Module
* Reports & Analytics Module
* File Upload Module
* Real-Time Notification Module

---

# 🔒 Security

* JWT Authentication
* Password Encryption
* Helmet Security Headers
* CORS Protection
* Request Validation
* Protected API Routes
* Environment Variable Protection

---

# 🚀 Future Enhancements

* Attendance Management System
* Online Examination Platform
* Payment Gateway Integration
* Mobile Application (React Native)
* Advanced Analytics Dashboard
* Learning Progress Tracking
* Parent Portal
* Video Learning Integration

---

# 👨‍💻 Developer

**Vishan Chathuranga**

* Full Stack Developer
* MERN Stack Developer
* TypeScript Enthusiast
* Software Engineering Student

---

# 📜 License

This project is licensed under the **MIT License**.

---

## ⭐ Support

If you like this project, please consider giving it a **Star ⭐** on GitHub and sharing it with others.

---

### Made with ❤️ using MERN Stack + TypeScript
