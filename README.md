# 🏦 Vertex Apex Bank — Automated ATM Transaction Simulator (Web Application)

A complete, modern, and responsive **Fintech ATM Web Application** built with **Python (Flask)**, **SQLite3**, **HTML5**, **CSS3**, **Bootstrap 5**, and **Vanilla JavaScript**. 

This project converts the traditional desktop ATM simulator into a browser-based online banking dashboard while demonstrating core Python syllabus concepts (variables, nested conditionals, while-loops with break statements, functions, lists/dictionaries, exception handling, and database transactions).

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
   - Starting Sample Balance: **₹ 10,000.00**
2. **Instant Deposit**:
   - Positive amount validation.
   - Enforces maximum ATM single deposit limit (₹ 2,00,000).
   - Atomic database update & balance recalculation.
3. **Cash Withdrawal**:
   - Enforces minimum ATM denomination (₹ 100).
   - Strict overdraft prevention: rejects withdrawals exceeding current balance.
   - Confirmation prompt before cash dispensation.
4. **Live Transaction Activity Passbook**:
   - Tabular history showing Transaction ID, Timestamp, Type, Amount (₹), and Resulting Balance (₹).
   - Color-coded transaction badges (Emerald for Deposits, Soft Red for Withdrawals, Blue for Balance Checks).
5. **Printable Mini-Statement Receipt (`/statement`)**:
   - Official transaction summary receipt page with session totals and print-optimized CSS (`@media print`).
   - One-click PDF save / physical print.
6. **Real-time KPI Metrics**:
   - Total Deposited, Total Withdrawn, and Total Transactions count.
   - Dynamically calculated using a Python `while` loop with a `break` statement.
7. **Demo Reset Action**:
   - Restores the account to initial ₹ 10,000 balance for demonstration purposes.

---

## 📁 Project Architecture & Structure

```text
ATM-Transaction-Simulator/
│
├── app.py                  # Flask Web Server, routes, and REST endpoints
├── database.py             # SQLite3 layer, atomic transactions, business logic
├── requirements.txt        # Production dependencies (Flask, gunicorn)
├── atm_bank.db             # Auto-generated SQLite database file
│
├── templates/
│   ├── index.html          # Main responsive fintech banking dashboard
│   └── statement.html      # Printable ATM mini-statement receipt
│
├── static/
│   ├── css/
│   │   └── style.css       # Custom fintech styles, themes, and print media
│   ├── js/
│   │   └── script.js       # Client validation, AJAX fetch engine, and live DOM updates
│   └── images/             # Static graphics and icons
│
└── README.md               # Complete documentation and deployment guide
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

## ☁️ Deployment Guide (Render / Cloud Platforms)

This application is configured for deployment on [Render](https://render.com) or any container/PaaS cloud host.

### Deploying on Render (Web Service)

1. **Push your code to GitHub / GitLab**.
2. **Log into Render** (`https://dashboard.render.com`) and click **New + > Web Service**.
3. **Connect your repository**.
4. Configure the build and run settings:
   - **Environment**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `gunicorn app:app`
5. **Environment Variables**:
   - `SECRET_KEY`: Set to any long random string (e.g. `your-super-secret-key-12345`).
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
