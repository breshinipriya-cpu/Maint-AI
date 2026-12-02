# MaintAI – Intelligent Software Maintenance Request Prioritization and Scheduling System
## Capstone Software Engineering Architecture & Specification Document

---

## 1. Executive Summary

**MaintAI** is an enterprise-grade intelligent maintenance request management and automated scheduling platform. It addresses the critical challenges in modern infrastructure and software facilities management: manual triage bottlenecks, delayed response to emergency hazards, technician scheduling conflicts, duplicate ticket spam, and lack of predictive visibility.

### Core Value Drivers:
1. **Deterministic Smart Priority Engine**: 5-factor weighted algorithm evaluating problem severity, safety hazard impact, user blast radius, operational disruption, and urgency target into a normalized 0–100 score and SLA classification (**Critical, High, Medium, Low**).
2. **Multi-Criteria Decision Analysis (MCDA) Technician Matcher**: Evaluates skill specialization match, live queue capacity, on-duty status, physical campus proximity, and historical performance ratings.
3. **Smart Duplicate Detection**: Lexical Jaccard token analysis combined with equipment asset tag and location matching to prevent redundant dispatches.
4. **Predictive Delay & Bottleneck Alert System**: Real-time evaluation of elapsed SLA time and estimated completion targets to alert management of imminent breaches.
5. **Asset QR Code Passports & Failure Analytics**: Scannable equipment tags, health score calculation based on recurring failures, and predictive maintenance scheduling.
6. **Before-and-After Quality Verification**: Technicians upload visual repair evidence, root cause analysis, labor hours, and replacement parts costs before closing work orders.

---

## 2. System Architecture Diagram

```mermaid
graph TD
    subgraph ClientLayer ["Client Layer (Presentation)"]
        UI["React 18 SPA (Tailwind CSS + Lucide + Recharts)"]
        AdminView["Admin Dashboard & Command Center"]
        TechView["Technician Work Order & Proof Portal"]
        ReqView["Requester Submission & Tracking Portal"]
        QRModal["QR Code Scanner & Asset Passport"]
    end

    subgraph Gateway ["Network & Security Layer"]
        ViteProxy["Vite Reverse Proxy / API Gateway"]
        AuthMiddleware["JWT Authentication & RBAC Guard"]
        RateLimiter["CORS & Request Sanitizer"]
    end

    subgraph ServiceLayer ["MaintAI Backend Services (Node.js & Express)"]
        PriorityEngine["Smart Priority Engine (5-Factor Scoring)"]
        TechMatcher["MCDA Technician Matching Engine"]
        DupDetector["Smart Duplicate Detection (NLP / Jaccard)"]
        AIAssistant["AI Triage Assistant (Local Rule-Based NLP)"]
        DelayPredictor["Predictive Delay & Bottleneck Alert System"]
        ReportEngine["PDF (PDFKit/jsPDF) & Excel (ExcelJS/XLSX) Generator"]
    end

    subgraph DataLayer ["Data & Storage Layer"]
        DBRouter{"Database Connection Router"}
        MongoDB[("Real MongoDB Engine / URI")]
        EmbeddedStore[("MaintAI Embedded ACID Document Store")]
        FileStorage["Evidence Photographs Storage"]
    end

    UI --> Gateway
    Gateway --> ServiceLayer
    ServiceLayer --> DBRouter
    DBRouter -->|Port 27017 Available| MongoDB
    DBRouter -->|Zero-Config Fallback| EmbeddedStore
    ServiceLayer --> FileStorage
```

---

## 3. Use Case Diagram

```mermaid
graph LR
    subgraph Users ["Actors"]
        Admin(("Administrator"))
        Tech(("Technician"))
        Req(("Requester / Employee"))
        SystemClock(("System SLA Clock"))
    end

    subgraph UseCases ["Core Platform Use Cases"]
        UC1["Submit Maintenance Request"]
        UC2["AI Triage & Troubleshooting Recommendation"]
        UC3["Automatic Priority Classification"]
        UC4["Admin Priority Override with Audit Reason"]
        UC5["Intelligent Technician Matching & Dispatch"]
        UC6["Schedule Slot Management & Collision Avoidance"]
        UC7["Start / Pause / Complete Work Order"]
        UC8["Upload Before & After Verification Photos"]
        UC9["Record Labor Hours & Spare Parts Cost"]
        UC10["Scan Equipment QR Code Passport"]
        UC11["Monitor Live SLA Countdown Timer"]
        UC12["Predictive Delay & Bottleneck Warning"]
        UC13["Submit 5-Star Feedback & Rating"]
        UC14["Export PDF & Excel Analytical Reports"]
    end

    Req --> UC1
    Req --> UC2
    Req --> UC10
    Req --> UC11
    Req --> UC13

    Admin --> UC3
    Admin --> UC4
    Admin --> UC5
    Admin --> UC6
    Admin --> UC10
    Admin --> UC12
    Admin --> UC14

    Tech --> UC6
    Tech --> UC7
    Tech --> UC8
    Tech --> UC9
    Tech --> UC10
    Tech --> UC11

    SystemClock --> UC3
    SystemClock --> UC11
    SystemClock --> UC12
```

---

## 4. Activity Diagram – Request Intake, AI Prioritization & Dispatch

```mermaid
flowchart TD
    Start([User Initiates Request]) --> InputData[Enter Title, Description, Location, Asset]
    InputData --> RealtimeAI[Local NLP Assistant Analyzes Text]
    RealtimeAI --> CategorySuggest[Suggest Category & Immediate Safety Steps]
    InputData --> DupCheck[Duplicate Engine Scans Active Open Tickets]
    
    DupCheck --> IsDup{Similarity > 65%?}
    IsDup -->|Yes| FlagDup[Flag Suspected Duplicate Warning Banner]
    IsDup -->|No| ClearDup[Mark Unique Request]
    
    FlagDup --> SubmitReq[User Submits Maintenance Form]
    ClearDup --> SubmitReq
    
    SubmitReq --> PriorityCalc[Smart Priority Engine Computes Weighted Score 0-100]
    
    PriorityCalc --> CheckEmergency{Emergency Keywords / Hazard Identified?}
    CheckEmergency -->|Yes| SetCritical[Assign Critical Priority + 4hr SLA + Emergency Broadcast]
    CheckEmergency -->|No| BracketScore{Score >= 80? >= 60? >= 40?}
    
    BracketScore -->|Score >= 80| SetCritical
    BracketScore -->|Score >= 60| SetHigh[Assign High Priority + 12hr SLA]
    BracketScore -->|Score >= 40| SetMedium[Assign Medium Priority + 36hr SLA]
    BracketScore -->|Score < 40| SetLow[Assign Low Priority + 72hr SLA]
    
    SetCritical --> MCDAMatch[MCDA Algorithm Evaluates Technicians]
    SetHigh --> MCDAMatch
    SetMedium --> MCDAMatch
    SetLow --> MCDAMatch
    
    MCDAMatch --> CheckTopScore{Top Match Score >= 50%?}
    CheckTopScore -->|Yes| AutoAssign[Auto-Assign Best Technician & Schedule Slot]
    CheckTopScore -->|No| QueueAdmin[Queue in Admin Command for Manual Dispatch]
    
    AutoAssign --> NotifyTech[Send Real-Time Notification to Technician]
    QueueAdmin --> NotifyAdmin[Send Triage Notification to Admin]
    
    NotifyTech --> End([Ticket Active in Dispatch Queue])
    NotifyAdmin --> End
```

---

## 5. Data Flow Diagram (DFD Level 1)

```mermaid
graph TD
    User([User / Requester])
    Admin([Administrator])
    Tech([Technician])
    
    P1["1.0 Request Intake & NLP Triage"]
    P2["2.0 Smart Priority Scoring"]
    P3["3.0 Technician MCDA Matching"]
    P4["4.0 Work Order Lifecycle & Verification"]
    P5["5.0 SLA Monitoring & Delay Risk Alerts"]
    P6["6.0 Analytics & Reporting"]
    
    D1[("D1: Maintenance Requests")]
    D2[("D2: Technicians & Capacities")]
    D3[("D3: Equipment & QR Assets")]
    D4[("D4: Notifications & Audit Logs")]
    
    User -->|Submit Ticket Form| P1
    P1 -->|Fetch Asset Data| D3
    P1 -->|Check Existing Tickets| D1
    P1 -->|Send Clean Parameters| P2
    
    P2 -->|Save Scored Ticket| D1
    P2 -->|Log Audit Trail| D4
    P2 -->|Request Candidate Match| P3
    
    P3 -->|Read Technician Profiles & Schedules| D2
    P3 -->|Assign Technician & Slot| D1
    P3 -->|Dispatch Assignment Notice| D4
    
    Tech -->|Update Status & Upload Photos| P4
    P4 -->|Update Workload & Task Count| D2
    P4 -->|Write Resolution Notes & Costs| D1
    
    D1 -->|Poll Active SLA Timers| P5
    P5 -->|Trigger Delay Warnings| D4
    D4 -->|Broadcast Alerts| Admin
    D4 -->|Broadcast Alerts| Tech
    
    Admin -->|Request Metrics & Export| P6
    D1 -->|Aggregate Ticket Data| P6
    D2 -->|Aggregate Labor Data| P6
    P6 -->|Download Excel / PDF| Admin
```

---

## 6. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    USER ||--o{ MAINTENANCE_REQUEST : "submits"
    USER ||--o| TECHNICIAN : "profiles"
    USER ||--o{ NOTIFICATION : "receives"
    USER ||--o{ AUDIT_LOG : "triggers"
    USER ||--o{ FEEDBACK : "rates"
    
    TECHNICIAN ||--o{ MAINTENANCE_REQUEST : "assigned_to"
    TECHNICIAN ||--o{ SCHEDULE : "scheduled_for"
    TECHNICIAN ||--o{ FEEDBACK : "evaluated_by"
    
    EQUIPMENT ||--o{ MAINTENANCE_REQUEST : "subject_of"
    
    MAINTENANCE_REQUEST ||--o| SCHEDULE : "has_slot"
    MAINTENANCE_REQUEST ||--o| FEEDBACK : "evaluated_in"

    USER {
        string _id PK
        string name
        string email
        string password
        string role
        string department
        string phone
        string status
        date createdAt
    }

    TECHNICIAN {
        string _id PK
        string userId FK
        string name
        string email
        string[] skills
        string certificationLevel
        string baseLocation
        string availabilityStatus
        number currentWorkload
        number maxCapacity
        number rating
        number completedTasksCount
        number hourlyRate
    }

    EQUIPMENT {
        string _id PK
        string assetTag
        string name
        string category
        string location
        string building
        string floor
        string room
        string status
        string qrCodeData
        number failureCount
        number healthScore
    }

    MAINTENANCE_REQUEST {
        string _id PK
        string ticketNumber
        string title
        string description
        string category
        string location
        string requesterId FK
        string assignedTechnicianId FK
        string equipmentId FK
        string priority
        number priorityScore
        string status
        boolean isEmergency
        object scheduling
        object resolution
        object costTracking
        object duplicateAlert
    }

    SCHEDULE {
        string _id PK
        string requestId FK
        string technicianId FK
        string title
        date startTime
        date endTime
        string status
        boolean conflictDetected
    }

    NOTIFICATION {
        string _id PK
        string recipient FK
        string title
        string message
        string type
        boolean read
        string link
        date createdAt
    }

    FEEDBACK {
        string _id PK
        string requestId FK
        string requesterId FK
        string technicianId FK
        number rating
        number timelinessRating
        number qualityRating
        string comment
        date createdAt
    }

    AUDIT_LOG {
        string _id PK
        string userId FK
        string userName
        string userRole
        string action
        string targetEntity
        string targetId
        string details
        date timestamp
    }
```

---

## 7. Module Descriptions & Core Capabilities

### Module 1: Maintenance Request Management & Priority Classification
- **User Authentication**: Secure JWT token generation with bcrypt salt hashing. Supports `admin`, `technician`, and `requester` roles.
- **Request Submission**: Captures structured title, description, category, campus location (Building, Floor, Room), equipment asset tag, and photo evidence.
- **Smart Priority Engine**: Deterministic weighted evaluation:
  $$\text{Score} = (\text{Severity} \times 0.25) + (\text{Safety} \times 0.25) + (\text{Users} \times 0.20) + (\text{Operations} \times 0.15) + (\text{Urgency} \times 0.15)$$
- **Algorithmic Justification**: Generates transparent human-readable explanations detailing why a specific priority was assigned.
- **Admin Priority Override**: Authorized administrators can override priority scores with mandatory audit logging.
- **Duplicate Detection**: Uses token Jaccard similarity and asset/location cross-referencing to alert users before creating duplicate tickets.

### Module 2: Intelligent Scheduling & Technician Assignment
- **Technician Profiles**: Tracks skills, certification level, availability (`available`, `busy`, `on_leave`), base location, and customer ratings.
- **MCDA Matching Algorithm**: Evaluates:
  - Skill Compatibility (40%)
  - Current Workload & Bandwidth (25%)
  - Duty Availability (15%)
  - Location Proximity (10%)
  - Historical Rating & Speed (10%)
- **Scheduling Calendar**: Interactive month/week views with collision conflict detection.
- **Emergency Rescheduling**: Automated shifting of maintenance windows with notifications sent to technicians.

### Module 3: Request Tracking, Notifications & SLA Reporting
- **Lifecycle Statuses**: `Submitted` $\rightarrow$ `Approved` $\rightarrow$ `Assigned` $\rightarrow$ `In Progress` $\rightarrow$ `On Hold` $\rightarrow$ `Completed` $\rightarrow$ `Rejected`.
- **Live SLA Countdown**: Ticking timer displaying remaining hours/minutes until SLA expiration, turning amber at 75% consumed and flashing red when breached.
- **Predictive Delay Alert System**: Flags tickets exceeding expected duration or sitting unassigned past threshold windows.
- **Before-and-After Verification**: Technicians record root cause analysis, repair steps, labor hours, replacement parts costs, and verified completion photographs.
- **Analytical Reports**: One-click PDF report generation and Excel (.xlsx) export.

---

## 8. Functional & Non-Functional Requirements

### Functional Requirements
- **FR-01**: The system shall authenticate users and restrict dashboard views according to assigned role.
- **FR-02**: The system shall compute a 0–100 priority score for every submitted request and map it to Critical, High, Medium, or Low brackets.
- **FR-03**: The system shall detect emergency triggers (e.g. fire, arcing, hazardous leaks) and escalate tickets to Critical with immediate broadcast alerts.
- **FR-04**: The system shall match and recommend the top 3 best-suited technicians using multi-criteria ranking.
- **FR-05**: The system shall flag duplicate requests exceeding a 65% similarity threshold.
- **FR-06**: The system shall detect overlapping calendar schedules for technicians and display collision warnings.
- **FR-07**: Technicians shall be required to log labor hours and resolution evidence before setting a ticket to Completed.
- **FR-08**: Requesters shall be able to submit 1-to-5 star satisfaction feedback on completed work orders.
- **FR-09**: The system shall export formatted PDF and Excel reports with operational KPIs.

### Non-Functional Requirements
- **NFR-01 (Zero-Config Availability)**: The backend shall connect to real MongoDB when available, and automatically fall back to an embedded ACID document store if the MongoDB daemon is offline.
- **NFR-02 (Performance)**: Dashboard analytics and priority calculations shall complete in under 150 milliseconds.
- **NFR-03 (Security)**: Passwords shall be salted and hashed with bcrypt (10 rounds); API endpoints shall be protected by Bearer JWT tokens.
- **NFR-04 (Usability)**: Responsive enterprise navy-and-white theme conforming to WCAG contrast standards.

---

## 9. Verification & Testing Matrix

| Test ID | Module | Scenario | Expected Outcome | Status |
|---|---|---|---|---|
| TC-01 | Auth | Login with invalid credentials | Return 401 with "Invalid credentials" | PASS |
| TC-02 | Auth | 1-Click Demo role switching | Instantly switches between Admin, Tech, Requester | PASS |
| TC-03 | Priority | Emergency keyword input ("sparking") | Score $\ge 90$, Priority Critical, SLA 4 hours | PASS |
| TC-04 | Duplicate | Submit identical issue for EQ-SEC-505 | Flag "Potential Duplicate Request Detected" (88% Match) | PASS |
| TC-05 | Matching | Request in category "Electrical" | Alex Rivera (Master Electrician) ranked #1 Match | PASS |
| TC-06 | Conflict | Double-book technician in same slot | Highlight schedule conflict warning banner | PASS |
| TC-07 | SLA | View overdue request REQ-2026-0003 | Display "SLA Overdue" with active timer | PASS |
| TC-08 | Reports | Click "Export Excel Data" | Generates and downloads formatted `.xlsx` file | PASS |
| TC-09 | Reports | Click "Download PDF Report" | Generates and downloads formatted `.pdf` document | PASS |
| TC-10 | QR Scanner | Scan asset tag "EQ-SRV-303" | Displays asset health score (84%) and location | PASS |

---

## 10. Execution & Installation Guide

### Prerequisites
- Node.js v18+ (tested on Node v24.21.0)
- npm v9+

### Quick Start (Single Command)
From the root repository directory:
```bash
# 1. Start full-stack application (serves both API & React UI on port 5000)
npm start
```
Open your browser to: **`http://localhost:5000`**

### Development Mode (Hot Reload)
```bash
# Terminal 1: Backend API
cd backend
npm run dev

# Terminal 2: React Vite Frontend
cd frontend
npm run dev
```

### Ready-to-Use Demo Credentials
- **Administrator Command**: `admin@maintai.com` / `Admin123!`
- **Maintenance Technician**: `tech.alex@maintai.com` / `Tech123!`
- **Operations Requester**: `requester@maintai.com` / `User123!`
*(Or simply click the 1-Click Demo Profile buttons in the navigation bar or login screen!)*
