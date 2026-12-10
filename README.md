# 🏦 Vertex Apex Bank — Automated ATM Transaction Simulator (Frontend Demo)

A complete, modern, and responsive **Frontend-Only ATM Demo Web Application** built with **HTML5**, **CSS3**, **Bootstrap 5**, **Vanilla JavaScript (localStorage)**, and **Python (Flask)** for serving pages and static assets.

> **Disclaimer**: This is a college mini-project frontend demonstration, not a real banking system. Each visitor's demo balance and transaction history are stored independently in their own browser's `localStorage`.

---

## 🎨 Visual Theme & Fintech Design

- **Primary Colors**: Deep Navy Blue (`#0a192f` / `#0f172a`), Clean White (`#ffffff`), Emerald Green (`#10b981`), and Soft Red (`#ef4444`).
- **Typography**: Modern font stack utilizing **Google Fonts Inter** for UI and **Consolas** for card/account numbers and receipts.
- **Components**: Luxury virtual debit card, 3 KPI metric stat cards, transaction terminal with presets, and an auto-synchronized passbook table.
- **Responsiveness**: Fully responsive across mobile, tablet, and desktop viewports using Bootstrap 5 grid.

---

## 🚀 Key Features

1. **Fintech Dashboard**:
   - Primary Account Holder: **Nyan Mondal**
   - Account Number: **XXXX-XXXX-4892**
   - Starting Demo Balance: **₹ 10,000.00** (independent per visitor browser via `localStorage`)
2. **Instant Deposit**:
   - Positive amount validation (rejects zero, negative, and non-numeric values).
   - Enforces maximum ATM single deposit limit (₹ 2,00,000).
   - Updates balance, KPIs, passbook, and `localStorage` immediately.
3. **Cash Withdrawal**:
   - Enforces minimum ATM denomination (₹ 100).
   - Strict overdraft prevention: rejects withdrawals exceeding current balance.
   - Confirmation prompt before cash dispensation.
4. **Refresh / Check Balance**:
   - Reloads current balance and transaction statistics directly from `localStorage` without any server database writes.
5. **Live Transaction Activity Passbook**:
   - Tabular history showing Transaction ID, Timestamp, Type, Amount (₹), and Resulting Balance (₹).
   - Color-coded transaction badges (Emerald for Deposits, Soft Red for Withdrawals).
6. **Printable Mini-Statement Receipt (`/statement`)**:
   - Official transaction summary receipt page hydrated from `localStorage` with print-optimized CSS (`@media print`).
   - One-click PDF save / physical print.
7. **Reset Demo Action**:
   - Restores the visitor's `localStorage` demo balance back to ₹ 10,000.00 with confirmation.

---

## 📁 Project Architecture & Structure

```text
ATM-Transaction-Simulator/
│
├── app.py                  # Lightweight Flask server serving templates & static assets
├── requirements.txt        # Production dependencies (Flask, gunicorn)
│
├── templates/
│   ├── index.html          # Main responsive fintech banking dashboard
│   └── statement.html      # Printable ATM mini-statement receipt
│
├── static/
│   ├── css/
│   │   └── style.css       # Custom fintech styles, themes, and print media
│   ├── js/
│   │   └── script.js       # Frontend ATM engine (validation, localStorage, live DOM)
│   └── images/             # Static graphics and icons
│
└── README.md               # Documentation and deployment guide
```

---

## 🎯 Syllabus Python Concepts Demonstrated

| # | Concept | Where It Is Used in Code |
|---|---|---|
| 1 | **Variables & Data Types** | `DEFAULT_ACCOUNT_NUMBER` (`str`), `INITIAL_ACCOUNT_BALANCE` (`float`), `amount` (`float`), `success` (`bool`). Defined in [database.py](file:///c:/Users/Nayan%20mondal/OneDrive/Desktop/ATM-Transaction-Simulator/database.py#L25-L35). |
| 2 | **Database Operations (`sqlite3`)** | Atomic transactions, parameter binding (`?` placeholders to prevent SQL injection), `conn.commit()`, and `conn.rollback()` in [database.py](file:///c:/Users/Nayan%20mondal/OneDrive/Desktop/ATM-Transaction-Simulator/database.py#L40-L100). |
| 3 | **Exception Handling (`try-except`)** | Validating user inputs against `ValueError` and catching `sqlite3.Error` in [database.py](file:///c:/Users/Nayan%20mondal/OneDrive/Desktop/ATM-Transaction-Simulator/database.py#L200-L240) and [app.py](file:///c:/Users/Nayan%20mondal/OneDrive/Desktop/ATM-Transaction-Simulator/app.py#L80-L115). |
| 4 | **Nested `if-else` Conditions** | In `process_withdrawal()`: outer `if` checks positive amount; first nested `if` checks minimum denomination (₹100); second nested `if-else` checks `amount <= current_balance`. |
| 5 | **`while` Loop with `break`** | In `calculate_kpi_totals()` in [database.py](file:///c:/Users/Nayan%20mondal/OneDrive/Desktop/ATM-Transaction-Simulator/database.py#L170-L210): loops through records and breaks out cleanly when index reaches record length. |
| 6 | **Functions & Decorators** | Modular functions with docstrings, and Flask route decorators (`@app.route("/", methods=["GET"])`) in [app.py](file:///c:/Users/Nayan%20mondal/OneDrive/Desktop/ATM-Transaction-Simulator/app.py). |
| 7 | **Lists and Dictionaries** | Processing database rows into lists of dictionaries for JSON serialization and Jinja template loops. |

---

## 💻 Local Setup & Execution Guide

### Prerequisites
- Python 3.8+ installed on your computer.

### Step 1: Clone or Navigate to the Folder
```bash
cd "c:\Users\Nayan mondal\OneDrive\Desktop\ATM-Transaction-Simulator"
```

### Step 2: Install Dependencies
```bash
pip install -r requirements.txt
```

### Step 3: Run the Flask Web Application
```bash
python app.py
```

### Step 4: Access in Your Browser
Open your browser and navigate to:
```
http://127.0.0.1:5000
```

---

## 🌐 Live Production Website

- **Live URL**: [https://atm-transaction-simulator.vercel.app/](https://atm-transaction-simulator.vercel.app/)

---

## ☁️ Deployment Guide (Vercel & Render)

### Deploying on Vercel (Current Production Host)

This application runs cleanly on **Vercel** with zero server-side database writes:

1. **Push updates to GitHub (`main` branch)** — Vercel automatically triggers a new build and deploys to [atm-transaction-simulator.vercel.app](https://atm-transaction-simulator.vercel.app/).
2. **Multi-Device / Multi-Visitor Isolation**:
   - No backend SQLite writes are executed on Vercel, avoiding read-only filesystem errors.
   - Every visitor's balance, KPI totals, and transaction passbook are stored independently inside their own browser's `localStorage`.

### Deploying on Render (Web Service)

1. **Push your code to GitHub / GitLab**.
2. **Log into Render** (`https://dashboard.render.com`) and click **New + > Web Service**.
3. **Connect your repository**.
4. Configure the build and run settings:
   - **Environment**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `gunicorn app:app`
5. **Environment Variables**:
   - `SECRET_KEY`: Set to any long random string.
   - `FLASK_DEBUG`: `False`
   - `PORT`: Automatically assigned by Render (handled dynamically in `app.py`).
6. Click **Deploy Web Service**. Your ATM simulator website will be live with a secure `https://` URL!

---

## 🧪 Quick Test Checklist

1. **Verify Balance**: Account shows **₹ 10,000.00**.
2. **Deposit Operation**: Enter `2500` or click `+₹2000`, click **Deposit Funds**.
   - Balance becomes **₹ 12,500.00**; Total Deposited KPI updates to **₹ 2,500.00**.
3. **Withdraw Operation**: Enter `3000`, click **Withdraw Cash**, confirm prompt.
   - Balance becomes **₹ 9,500.00**; Total Withdrawn KPI updates to **₹ 3,000.00**.
4. **Overdraft Protection**: Enter `25000`, click **Withdraw Cash**.
   - System declines with `"Insufficient balance!"` error toast.
5. **Mini-Statement**: Click **View Mini-Statement** to open `/statement`, verify receipt items and test the **Print Statement** button.
6. **Reset Account**: Click **Reset Demo** in the top navigation bar to reset the database back to ₹ 10,000.
