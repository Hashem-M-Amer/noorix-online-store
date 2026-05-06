# NOORIX ONLINE STORE - Premium E-commerce Platform

A modern, high-performance e-commerce platform built with React, TypeScript, and a robust Node.js backend. This project features a stunning premium design, full RTL support (Arabic/English), and a powerful admin dashboard.

## ✨ Features

- 💎 **Premium Design**: Modern UI with glassmorphism, smooth animations, and curated color palettes.
- 🌍 **Full Localization**: Seamless switching between Arabic (RTL) and English (LTR).
- 🌓 **Dark/Light Mode**: Elegant theme support across all pages.
- 🛍️ **Shopping Experience**: Product filtering, detailed pages, cart management, and a streamlined checkout flow.
- 🔐 **Authentication**: Secure JWT-based login and registration system.
- 📊 **Admin Dashboard**: Complete CRUD for products, user management, site settings, and business analytics.
- 📱 **Fully Responsive**: Optimized for desktops, tablets, and mobile devices.

## 🚀 Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS, Framer Motion, Lucide Icons, Wouter.
- **Backend**: Node.js (Express), Mongoose, JWT, Pino (Logging).
- **Architecture**: Monorepo managed by pnpm workspaces.

## 🛠️ Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [pnpm](https://pnpm.io/) (v8+)
- [MongoDB](https://www.mongodb.com/) (Local or Atlas)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   cd YOUR_REPO_NAME
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Set up environment variables:
   - Create a `.env` file in the root directory.
   - Create a `.env` file in `artifacts/api-server/`.
   - Add your MongoDB URI and JWT secret to the server's `.env`.

### Development

Run the development servers:
```bash
pnpm dev
```
This will start the frontend and backend concurrently.

### Seeding Data

To populate the database with initial products and settings:
```bash
pnpm seed
```

## 📦 Deployment

### Backend
The backend can be deployed to platforms like Render, Railway, or a VPS. Ensure you set the environment variables in your deployment dashboard.

### Frontend
The frontend can be deployed to GitHub Pages, Vercel, or Netlify.
To build for production:
```bash
pnpm build
```

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Developed by
**Hashim Amer**
