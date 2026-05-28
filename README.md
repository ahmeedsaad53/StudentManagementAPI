# Student Management System

A modern full-stack **Student Management System** built with **ASP.NET Core Web API** on the backend and **React + Vite** on the frontend.
The system helps educational centers and teachers manage students, attendance, groups, grades, and monthly payments through a clean dashboard and responsive interface.

> Backend API: `ASP.NET Core Web API`
> Frontend: `React + Vite + TailwindCSS (vibe coding)`

---

# Table of Contents

* [Overview](#overview)
* [Features](#features)
* [Tech Stack](#tech-stack)
* [Architecture](#architecture)
* [Project Structure](#project-structure)
* [Data Model](#data-model)
* [API Reference](#api-reference)
* [Getting Started](#getting-started)
* [Configuration](#configuration)
* [Dashboard Features](#dashboard-features)
* [Future Improvements](#future-improvements)
* [License](#license)

---

# Overview

The Student Management System is designed to simplify educational management operations for teachers, academies, and learning centers.

The application allows administrators to:

* Manage students and organize them into groups
* Track daily attendance records
* Handle student payments
* Monitor attendance statistics and payment analytics
* Display interactive charts and dashboard insights

The frontend is fully responsive and supports **Arabic RTL design** with a modern user interface powered by **Tailwind CSS**.

---

# Features

## Authentication

* Secure login system
* Protected API endpoints
* Authentication using JWT tokens

## Student Management

* Add, edit, delete students
* Assign students to groups
* Assign grades/classes
* View student details and attendance history

## Attendance Management

* Record daily attendance
* Mark students as present or absent
* View attendance analytics
* Smart attendance tracking dashboard

## Payment Management

* Record monthly student payments
* Prevent duplicate monthly payments
* Display monthly and yearly revenue statistics

## Group Management

* Create and manage groups
* Assign students to specific groups

## Dashboard & Analytics

* Total students count
* Attendance statistics
* Monthly attendance rate
* Revenue analytics
* Weekly attendance charts
* Absence alerts
* CSV export functionality

## User Experience

* Modern responsive UI
* RTL Arabic support
* Interactive charts using Recharts
* Smooth animations using Framer Motion

---

# Tech Stack

## Backend

| Layer             | Technology            |
| ----------------- | --------------------- |
| Framework         | ASP.NET Core Web API  |
| ORM               | Entity Framework Core |
| Database          | SQL Server            |
| Authentication    | JWT Authentication    |
| API Documentation | Swagger               |

---

## Frontend

| Layer       | Technology       |
| ----------- | ---------------- |
| Framework   | React            |
| Build Tool  | Vite             |
| Styling     | Tailwind CSS     |
| Charts      | Recharts         |
| Animations  | Framer Motion    |
| Routing     | React Router DOM |
| HTTP Client | Axios            |
| Icons       | React Icons      |

---

# Architecture

The application follows a standard layered architecture:

```text
Client (React)
      │
      ▼
ASP.NET Core Controllers
      │
      ▼
Entity Framework Core
      │
      ▼
SQL Server Database
```

The frontend communicates with the backend using RESTful APIs through Axios.

---

# Project Structure

```text
StudentManagementSystem/
│
├── BackEnd/
│   ├── Controllers/
│   │   ├── AuthController.cs
│   │   ├── StudentController.cs
│   │   ├── AttendanceController.cs
│   │   ├── PaymentController.cs
│   │   └── GroupController.cs
│   │
│   ├── Data/
│   ├── DTO/
│   ├── Migrations/
│   ├── Program.cs
│   └── appsettings.json
│
├── FrontEnd/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

---

# Data Model

```text
Group (1) ────< (N) Student (N) >──── (1) Grade

Student (1)
    │
    ├────< Attendance (N)
    │
    └────< Payment (N)
```

---

# API Reference

Base URL:

```text
http://localhost:5000/api
```

---

## Authentication

| Method | Endpoint         | Description       |
| ------ | ---------------- | ----------------- |
| POST   | `/Auth/login`    | User login        |
| POST   | `/Auth/register` | Register new user |

---

## Students

| Method | Endpoint        | Description       |
| ------ | --------------- | ----------------- |
| GET    | `/Student`      | Get all students  |
| GET    | `/Student/{id}` | Get student by ID |
| POST   | `/Student`      | Create student    |
| PUT    | `/Student/{id}` | Update student    |
| DELETE | `/Student/{id}` | Delete student    |

---

## Attendance

| Method | Endpoint                  | Description            |
| ------ | ------------------------- | ---------------------- |
| GET    | `/Attendance`             | Get attendance records |
| GET    | `/Attendance/today`       | Get today's attendance |
| POST   | `/Attendance`             | Add attendance         |
| GET    | `/Attendance/date/{date}` | Get attendance by date |

---

## Payments

| Method | Endpoint        | Description      |
| ------ | --------------- | ---------------- |
| GET    | `/Payment`      | Get all payments |
| POST   | `/Payment`      | Add payment      |
| DELETE | `/Payment/{id}` | Delete payment   |

---

## Groups

| Method | Endpoint      | Description    |
| ------ | ------------- | -------------- |
| GET    | `/Group`      | Get all groups |
| POST   | `/Group`      | Create group   |
| PUT    | `/Group/{id}` | Update group   |
| DELETE | `/Group/{id}` | Delete group   |

---

# Getting Started

## Prerequisites

* .NET SDK
* Node.js
* SQL Server
* Visual Studio / VS Code

---

# Backend Setup

```bash
cd BackEnd
```

Restore packages:

```bash
dotnet restore
```

Apply migrations:

```bash
dotnet ef database update
```

Run backend:

```bash
dotnet run
```

Swagger will be available at:

```text
https://localhost:xxxx/swagger
```

---

# Frontend Setup

```bash
cd FrontEnd
```

Install dependencies:

```bash
npm install
```

Run frontend:

```bash
npm run dev
```

---

# Configuration

## Backend Database Connection

Configure the SQL Server connection string in:

```text
appsettings.json
```

Example:

```json
"ConnectionStrings": {
  "DefaultConnection": "Server=.;Database=StudentManagementDB;Trusted_Connection=True;TrustServerCertificate=True;"
}
```

---

## Frontend API URL

Update Axios base URL inside:

```text
src/services/api.js
```

Example:

```js
baseURL: "https://localhost:7216/api"
```

---

# Dashboard Features

The dashboard includes:

* Student statistics
* Attendance overview
* Monthly attendance percentage
* Weekly attendance charts
* Monthly & yearly revenue tracking
* Absence alerts
* Search & filtering system
* CSV export support

---

# Future Improvements

* Parent notification system (WhatsApp/SMS)
* Role-based authorization
* Desktop application version
* AI attendance prediction
* Export reports to PDF
* Mobile application support

---

# License

This project is created for educational and portfolio purposes.

---

