# GrievanceDesk

A complete employee grievance portal with email notifications, auto-escalation, and admin management.

## Project Structure

```
grievance-portal/
├── src/                    # React frontend
│   ├── pages/
│   │   ├── SubmitConcern.js
│   │   ├── TrackTicket.js
│   │   └── AdminPanel.js
│   ├── utils/
│   │   └── storage.js      # LocalStorage helpers
│   └── App.js
├── server/                 # Node.js backend
│   ├── server.js           # Express + Nodemailer
│   ├── package.json
│   └── .env.example        # → copy to .env
└── public/
    └── index.html
```

## Setup & Run

### 1. Frontend (React)
```bash
# From root directory
npm install
npm start
# Runs on http://localhost:3000
```

### 2. Backend (Node.js)
```bash
cd server
npm install

# Setup environment
cp .env.example .env
# Edit .env with your Gmail credentials

npm start
# Runs on http://localhost:4000
```

### 3. Environment (.env)
```
EMAIL_SERVICE=gmail
EMAIL_USER=your@gmail.com
EMAIL_PASS=xxxx xxxx xxxx xxxx   ← Gmail App Password (NOT your login password)
EMAIL_FROM_NAME=GrievanceDesk
PORT=4000
FRONTEND_URL=http://localhost:3000
```

### Gmail App Password Setup
1. Go to myaccount.google.com → Security
2. Enable 2-Step Verification
3. Go to App Passwords → Generate for "Mail"
4. Paste the 16-char password in EMAIL_PASS

## Features

### Submit Concern (index `/`)
- Employee fills form (name, emp code, email, department)
- Describes issue + expected outcome
- Selects priority (Low / Normal / High / Urgent)
- Chooses a board member
- On submit: board member receives email with **Resolve** and **Unsolved** buttons
- Employee gets a unique Ticket ID (e.g. `TKT-A1B2C3`)

### Track Ticket (`/track`)
- Enter ticket ID to see current status
- Shows: assigned member, priority, dates, issue details, status badge

### Admin Panel (`/admin`)
- **Board members tab**: Add/edit/remove members, set founder email
- **Email config tab**: Enter Nodemailer SMTP settings with .env instructions
- **All tickets tab**: View all tickets with status, filter, refresh

## Email Flow

```
Employee submits → Board member gets email with Resolve/Unsolved buttons
                              ↓
           Board member clicks Resolve → Employee gets "resolved" email
                                       → Founder gets notification
                              ↓
           Board member clicks Unsolved → Founder + Board member get email
                              ↓
           No action in 24hrs → Auto-escalation email to Founder + Board member
```

## Status Types
| Status | Meaning |
|--------|---------|
| `pending` | Submitted, awaiting board member action |
| `resolved` | Marked as resolved by board member |
| `unsolved` | Marked as unresolved by board member |
| `escalated` | No action taken within 24 hours |
