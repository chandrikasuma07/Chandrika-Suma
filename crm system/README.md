# AeroCRM - Premium Customer Relationship Management Web Application

AeroCRM is a premium, high-fidelity mock Customer Relationship Management (CRM) single-page application built on a validated executable system specification. 

It is implemented with pure, raw HTML5, CSS3, and JavaScript, and designed to demonstrate user authentication, contact management (CRUD), interactive dashboards, billing simulations via Stripe endpoints, and dynamic Role-Based Access Control (RBAC).

---

## 🎨 Design Features
- **Aesthetic Premium Dark Theme:** Developed using curated HSL tailored variables, smooth CSS grid alignments, glassmorphic card overlays, and subtle ambient backdrop animations.
- **Micro-Animations:** Fluid transitions on hover, modals, notification toasts, and chart updates.
- **Fully Responsive Layout:** Optimized to look great on desktop monitors, tablets, and mobile screens.

---

## 🔒 Key Functions & RBAC Perms
AeroCRM supports three distinct user roles:

| Feature / Action | Admin | Manager | Agent |
|:---|:---:|:---:|:---:|
| **View Dashboard & Metrics** | Yes (Full) | Yes (Restricted Rev) | Yes (Restricted Rev) |
| **Search / View Contacts** | Yes | Yes | Yes |
| **Create / Edit Contacts** | Yes | Yes | Yes |
| **Delete Contacts** | **Yes** | No (Disabled) | No (Disabled) |
| **View Payments Ledger** | **Yes** | No (Hidden) | No (Hidden) |
| **Process New Payments** | **Yes** | No (Hidden) | No (Hidden) |

*A global **RBAC Simulator Bar** is embedded at the top of the interface, letting you switch between Admin, Manager, and Agent views dynamically in one click without logging out.*

---

## 🛠️ Local Startup & Execution

This project is configured to run using a lightweight dev server (Vite).

### Prerequisites
- [Node.js](https://nodejs.org/) (v16.0 or higher recommended)

### Getting Started

1. Open your terminal in this directory.
2. Install the lightweight development server:
   ```bash
   npm install
   ```
3. Boot up the local development server:
   ```bash
   npm run dev
   ```
4. Click the link provided in the terminal (usually `http://localhost:5173`) to launch the application.

---

## 📂 Project Structure
- `specification.json`: The fully compiled and validated application schema.
- `index.html`: Shell page layout including the screen containers, modals, and login presets.
- `style.css`: Premium layout typography, dark variables, glassmorphic components, and charts.
- `app.js`: Local storage persistence, mock authentication, CRUD handlers, Stripe payment, and active RBAC rules.
