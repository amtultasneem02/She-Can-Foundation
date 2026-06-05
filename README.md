# She Can Foundation Website & Submissions System

A modern, responsive landing page and secure admin submissions management portal for the **She Can Foundation**.

## Features

- **Empowering Landing Page**: Clean responsive layout featuring the foundation's core pillars: STEM Education, Mentorship, and Leadership.
- **Glassmorphic Contact Form**: Styled using floating labels and real-time inline validation. Includes seamless state-machine transitions (Form -> Loading Spinner -> Success card -> Reset/Send another option).
- **Secure Admin Panel**: Dynamic login page, statistics dashboard cards, inbox list with detailed read modals, delete operations, status toggle controls, and client-side CSV exporters.
- **Robust API & Database**: Express server backed by an HTTP-only token cookie auth layer (JWT + Bcrypt) and a reliable JSON database (`db.json`) that requires zero database engines to compile on Windows.

## Getting Started

### Prerequisites

Make sure you have [Node.js](https://nodejs.org/) installed.

### Setup and Start

1. Navigate to the project directory:
   ```bash
   cd she-can-foundation
   ```

2. Run the server:
   ```bash
   npm start
   ```

3. Open your browser and access the URLs:
   - **Landing Page & Form**: [http://localhost:3000](http://localhost:3000)
   - **Admin Portal**: [http://localhost:3000/admin.html](http://localhost:3000/admin.html)

### Admin Credentials

- **Username**: `admin`
- **Password**: `admin123`

*(Note: These default credentials are automatically initialized upon the first run in `db.json` using secure Bcrypt hashing. You can edit `db.json` to customize credentials).*
