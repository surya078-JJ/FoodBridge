# FoodBridge

**FoodBridge** is a food donation and redistribution platform designed to help reduce food waste by connecting food donors with NGOs and coordinating volunteers who can help deliver donated food.

------------------------
## 👨‍💻 Developed By

**Jayasurya J**
[Jayasurya](https://github.com/surya078-JJ)

BE Computer Science and Engineering  
Karpagam Academy of Higher Education

------------------------

The platform provides role-based experiences for donors, NGOs, volunteers, and administrators.

## Table of Contents

- [Overview](#overview)
- [User Roles](#user-roles)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Security Notes](#security-notes)
- [Contributing](#contributing)

## Overview

FoodBridge aims to make surplus-food redistribution easier and more organized. Donors can publish available food, NGOs can discover and request donations, and volunteers can support collection and delivery. Administrators can oversee platform activity.

## User Roles

| Role | Responsibilities |
|---|---|
| **Donor** | Create and manage food donations and view donation requests. |
| **NGO** | Browse available food, request donations, and track requests. |
| **Volunteer** | View assigned delivery tasks and manage delivery progress. |
| **Admin** | Manage users, donations, requests, and platform reports. |

## Features

- User registration and login
- Role-based access to dashboards and application features
- Food donation creation and management
- NGO browsing and requesting available donations
- Donation request management
- Volunteer task assignment and delivery tracking
- User profile management
- Notifications
- Admin dashboards, user management, and reports
- Image upload support through Cloudinary (when configured)

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, JavaScript |
| Backend | Node.js, Express.js |
| API communication | REST API |
| Authentication | JSON Web Tokens (JWT) |
| Image storage | Cloudinary (optional/configuration dependent) |
| Database | Configure according to `backend/config/db.js` and `backend/.env.example` |

> Check the backend database configuration and environment example for the exact database provider and required connection settings.

## Project Structure

```text
FoodBridge/
├── backend/
│   ├── config/          # Database and Cloudinary configuration
│   ├── controllers/     # Request-handling logic
│   ├── middleware/      # Authentication, roles, validation, uploads, errors
│   ├── models/          # Data models
│   ├── routes/          # API route definitions
│   ├── utils/           # Token, notification, response and seed utilities
│   ├── .env.example     # Backend environment variable template
│   ├── API_DOCUMENTATION.md
│   └── package.json
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── assets/      # Static assets
│       ├── components/  # Reusable UI components
│       ├── context/     # Shared application context
│       ├── pages/       # Role-based application pages
│       ├── routes/      # Frontend route configuration
│       ├── services/    # API and service functions
│       ├── styles/      # CSS styles
│       └── utils/       # Helper functions
│   ├── .env.example    # Frontend environment variable template
│   └── package.json
│
└── README.md
```

## Getting Started

### Prerequisites

Install the following before running the project:

- [Node.js](https://nodejs.org/) (LTS recommended)
- npm (included with Node.js)
- Git
- The database service/provider configured by the backend
- A Cloudinary account only if image uploads are enabled

### 1. Clone the repository

***Git Admin : JAYASURYA J***

```bash
git clone https://github.com/surya078-JJ/FoodBridge.git
cd FoodBridge
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Configure backend environment variables

Create a `.env` file inside the `backend` directory using the example file:

```bash
# PowerShell
Copy-Item .env.example .env
```

Open `backend/.env` and provide the values required by the backend configuration, such as the database connection, JWT secret, server port, and Cloudinary credentials if used.

### 4. Install frontend dependencies

Open a second terminal from the project root:

```bash
cd frontend
npm install
```

Create the frontend environment file from its example:

```bash
# PowerShell
Copy-Item .env.example .env
```

Set the frontend API base URL to the address where the backend is running. Use the exact variable name shown in `frontend/.env.example`.

## Running the Application

Start the backend from the `backend` directory:

```bash
npm run dev
```

Start the frontend from the `frontend` directory in a separate terminal:

```bash
npm run dev
```

Vite will print the local frontend URL in the terminal. Open that URL in your browser.

> If either command is not defined in the corresponding `package.json`, check its `scripts` section and use the available start/development script.

## API Documentation

Backend API documentation and a Postman collection are included:

- `backend/API_DOCUMENTATION.md`
- `backend/FoodBridge_Postman_Collection.json`

You can import the Postman collection into Postman to test the available API endpoints. Configure its base URL and authentication values as required by your local backend.

## Security Notes

- Do not commit `.env` files or expose database credentials, JWT secrets, or API keys.
- Keep real credentials in local environment files and ensure those files are ignored by Git.
- Share `.env.example` with placeholder values only.
- If a secret was accidentally committed or pushed to a public repository, rotate that secret; removing the file in a later commit does not remove it from Git history.

## Contributing

1. Create a branch for your change.
2. Make and test your changes.
3. Commit with a clear message.
4. Push your branch and open a pull request.

---

**FoodBridge — Connecting surplus food with those who need it.**
