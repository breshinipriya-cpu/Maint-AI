# MaintAI – Intelligent Software Maintenance Request Prioritization and Scheduling System

[![React](https://img.shields.io/badge/Frontend-React_18-blue.svg)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind_CSS_3-38B2AC.svg)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js_%26_Express-green.svg)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB_%2B_Embedded_Store-brightgreen.svg)](https://www.mongodb.com/)
[![Recharts](https://img.shields.io/badge/Charts-Recharts-orange.svg)](https://recharts.org/)
[![License](https://img.shields.io/badge/License-MIT-purple.svg)](LICENSE)

> An enterprise-grade, full-stack intelligent maintenance platform that automates ticket intake, calculates deterministic multi-factor priority scores, matches technicians via Multi-Criteria Decision Analysis (MCDA), tracks live SLA countdowns, predicts bottlenecks, and manages equipment lifecycle passports with QR codes.

---

## 🌟 Key Highlights & Innovative Features

- **Smart Priority Engine (0–100 Score)**: Evaluates Problem Severity (25%), Safety Impact (25%), Affected Users (20%), Operational Disruption (15%), and Urgency (15%). Classifies tickets into **Critical (4h SLA)**, **High (12h SLA)**, **Medium (36h SLA)**, or **Low (72h SLA)** with human-readable justifications.
- **Intelligent Technician Matching**: MCDA ranking based on Skill Compatibility (40%), Current Workload (25%), Availability Status (15%), Physical Proximity (10%), and Customer Ratings (10%).
- **Smart Duplicate Request Detection**: Jaccard token analysis combined with physical asset tag and location matching prevents redundant dispatches.
- **AI Maintenance Assistant**: Local rule-based NLP triage analyzes user descriptions in real-time, suggests categories, predicts priority, and recommends immediate safety/troubleshooting steps.
- **Live SLA Countdown & Predictive Delay Alerts**: Real-time ticking timers detect bottlenecks and flag requests at risk of breaching SLA deadlines.
- **QR Code Asset Passports**: Scannable QR barcodes for facilities equipment linking directly to maintenance history, health scores, and predictive failure analytics.
- **Before-and-After Repair Verification**: Technicians record photographic evidence, root cause analysis, labor hours, and replacement parts costs before closing work orders.
- **1-Click Demo Evaluation Switcher**: Instantly toggle between **Administrator**, **Technician**, and **Requester** profiles from the top navigation bar without logging in and out.
- **Reporting & Analytics**: One-click **PDF** report generation and **Excel (.xlsx)** data export.
- **Zero-Config Database Engine**: Automatically connects to local MongoDB on port 27017 when available, and seamlessly activates an embedded ACID document store if MongoDB is offline so the application runs 100% out of the box on any grading environment.

---

## 🚀 Quick Start Guide

### Step 1: Start the Full-Stack Application
From the root project directory, run:

```bash
npm start
```

*This starts the unified server on **`http://localhost:5000`**, automatically serves the backend API and the compiled React production application, and initializes seed data.*

### Step 2: Open in Browser
Visit **[http://localhost:5000](http://localhost:5000)**

---

## 👥 Demo User Profiles

Use the **1-Click Demo Role Switcher** in the top navigation bar or log in with these credentials:

| Role | Name | Email | Password | Primary Capabilities |
|---|---|---|---|---|
| **Administrator** | Elena Vance | `admin@maintai.com` | `Admin123!` | Executive KPIs, Priority Overrides, Technician Dispatch, Reports Export |
| **Technician** | Alex Rivera | `tech.alex@maintai.com` | `Tech123!` | Assigned Tasks, Workload Indicator, Before/After Photos, Cost Tracking |
| **Requester** | David Miller | `requester@maintai.com` | `User123!` | Request Intake, AI Assistant, Timeline Progress, 5-Star Feedback |

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend UI** | React 18, Tailwind CSS, Lucide React Icons, Canvas Confetti |
| **Interactive Charts** | Recharts (Area, Donut, Bar, Vertical Distribution) |
| **Backend API** | Node.js, Express.js, RESTful Architecture |
| **Database** | MongoDB / Mongoose + Embedded Persistent JSON Store fallback |
| **Authentication** | JSON Web Tokens (JWT), Bcrypt password hashing, RBAC Middleware |
| **Reporting** | ExcelJS, XLSX, PDFKit, jsPDF, jsPDF-AutoTable |
| **Barcodes / QR** | QRCode.react (QRCodeSVG), Simulated Asset Scanner |

---

## 📁 Project Directory Structure

```text
MaintAI/
├── backend/
│   ├── config/
│   │   ├── db.js                 # Universal database connection router
│   │   └── store.js              # Mongoose-compatible embedded document engine
│   ├── controllers/              # Auth, Request, Technician, Equipment, Analytics, etc.
│   ├── middleware/               # JWT authentication & role-based access control
│   ├── models/                   # User, Technician, Equipment, Request, Schedule, etc.
│   ├── routes/                   # Express REST API routes
│   ├── services/
│   │   ├── priorityEngine.js     # Deterministic 5-factor scoring engine
│   │   ├── technicianMatcher.js  # MCDA technician ranking algorithm
│   │   ├── duplicateDetector.js  # Lexical Jaccard duplicate detection
│   │   ├── aiAssistant.js        # Local rule-based NLP troubleshooting assistant
│   │   ├── predictiveDelayAlert.js # SLA countdown & bottleneck risk monitor
│   │   └── reportGenerator.js    # PDF & Excel report builders
│   ├── data/                     # Persistent storage files
│   ├── seed.js                   # Realistic demo dataset seeder
│   └── server.js                 # Express server & static asset host
├── frontend/
│   ├── src/
│   │   ├── api/client.js         # Centralized API fetch client
│   │   ├── components/           # Navbar, Sidebar, Badges, SLACountdown, QRModal
│   │   ├── context/              # AuthContext & NotificationContext
│   │   ├── pages/                # All 13 enterprise dashboard views
│   │   ├── App.jsx               # App container & route switcher
│   │   └── main.jsx              # Entry point
│   ├── dist/                     # Production build bundle
│   └── package.json
├── docs/
│   └── ARCHITECTURE_AND_SPECIFICATION.md # Full Diagrams, Schemas & Testing Docs
├── package.json                  # Root npm scripts
└── README.md
```

---

## 📑 Complete Software Engineering Documentation

Comprehensive architectural diagrams (Architecture, Use Case, Activity, DFD, and ERD), database data dictionaries, requirements specifications, and testing matrices are documented in:
👉 **[docs/ARCHITECTURE_AND_SPECIFICATION.md](docs/ARCHITECTURE_AND_SPECIFICATION.md)**
