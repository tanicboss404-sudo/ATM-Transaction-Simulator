"""
================================================================================
           COLLEGE LAB PROJECT: AUTOMATED ATM TRANSACTION SIMULATOR
                 Module: Flask Web Application (app.py)
================================================================================
Description:
  Production-ready Flask application providing full web routes, REST endpoints,
  session management, secure transaction validation, and dynamic JSON API for
  the modern fintech banking dashboard.

Python Syllabus Concepts Demonstrated:
  1. Variables and Data Types
  2. Functions with decorators (@app.route)
  3. Conditional statements and HTTP method routing (GET, POST)
  4. Lists and dictionaries for template rendering and JSON responses
  5. Exception handling (try-except blocks)
  6. Database integration with sqlite3
================================================================================
"""

import os
from flask import (
    Flask,
    render_template,
    request,
    redirect,
    url_for,
    flash,
    jsonify
)
import database

# Initialize Flask application
app = Flask(__name__)

# ==============================================================================
# SYLLABUS CONCEPT 1: VARIABLES & ENVIRONMENT CONFIGURATION
# ==============================================================================
# Secure secret key from environment or fallback for development
app.config["SECRET_KEY"] = os.environ.get(
    "SECRET_KEY",
    "vertex-apex-bank-secure-secret-key-2026-college-lab"
)

# Initialize database tables on startup
database.init_db()


# ==============================================================================
# ROUTE 1: MAIN FINTECH DASHBOARD (GET /)
# ==============================================================================
@app.route("/", methods=["GET"])
def dashboard():
    """
    Renders the modern fintech banking dashboard.
    Fetches account details, dynamic KPI statistics, and transaction history.
    """
    try:
        # Fetch account details and calculate KPI totals
        account = database.get_account_details()
        kpis = database.calculate_kpi_totals()
        transactions = database.get_all_transactions()

        return render_template(
            "index.html",
            account=account,
            kpis=kpis,
            transactions=transactions
        )
    except Exception as e:
        flash(f"Error loading dashboard: {str(e)}", "danger")
        return render_template(
            "index.html",
            account={"account_number": "XXXX-XXXX-4892", "holder_name": "Nyan Mondal", "balance": 10000.0},
            kpis={"total_deposited": 0.0, "total_withdrawn": 0.0, "total_count": 0},
            transactions=[]
        )


# ==============================================================================
# ROUTE 2: DEPOSIT MONEY (POST /deposit)
# ==============================================================================
@app.route("/deposit", methods=["POST"])
def deposit():
    """
    Processes deposit requests. Supports both standard form submission
    and asynchronous AJAX JSON requests for seamless live updates.
    """
    # Determine if request is AJAX JSON or traditional Form POST
    is_json = request.is_json or request.headers.get("X-Requested-With") == "XMLHttpRequest"

    if is_json:
        data = request.get_json(silent=True) or {}
        raw_amount = data.get("amount")
    else:
        raw_amount = request.form.get("amount")

    # Validate presence of input
    if not raw_amount or str(raw_amount).strip() == "":
        msg = "Please enter an amount to deposit."
        if is_json:
            return jsonify({"success": False, "message": msg}), 400
        flash(msg, "warning")
        return redirect(url_for("dashboard"))

    # Execute deposit through database logic
    success, message, new_balance = database.process_deposit(raw_amount)

    # Return response based on request format
    if is_json:
        status_code = 200 if success else 400
        kpis = database.calculate_kpi_totals()
        transactions = database.get_all_transactions(limit=10)
        return jsonify({
            "success": success,
            "message": message,
            "new_balance": new_balance,
            "kpis": kpis,
            "transactions": transactions
        }), status_code

    flash(message, "success" if success else "danger")
    return redirect(url_for("dashboard"))


# ==============================================================================
# ROUTE 3: WITHDRAW CASH (POST /withdraw)
# ==============================================================================
@app.route("/withdraw", methods=["POST"])
def withdraw():
    """
    Processes withdrawal requests with fund checks and input validation.
    Supports both traditional Form POST and AJAX JSON requests.
    """
    is_json = request.is_json or request.headers.get("X-Requested-With") == "XMLHttpRequest"

    if is_json:
        data = request.get_json(silent=True) or {}
        raw_amount = data.get("amount")
    else:
        raw_amount = request.form.get("amount")

    if not raw_amount or str(raw_amount).strip() == "":
        msg = "Please enter an amount to withdraw."
        if is_json:
            return jsonify({"success": False, "message": msg}), 400
        flash(msg, "warning")
        return redirect(url_for("dashboard"))

    # Execute withdrawal through database logic
    success, message, new_balance = database.process_withdrawal(raw_amount)

    if is_json:
        status_code = 200 if success else 400
        kpis = database.calculate_kpi_totals()
        transactions = database.get_all_transactions(limit=10)
        return jsonify({
            "success": success,
            "message": message,
            "new_balance": new_balance,
            "kpis": kpis,
            "transactions": transactions
        }), status_code

    flash(message, "success" if success else "danger")
    return redirect(url_for("dashboard"))


# ==============================================================================
# ROUTE 4: CHECK BALANCE (POST /check-balance)
# ==============================================================================
@app.route("/check-balance", methods=["POST"])
def check_balance():
    """Logs a balance check operation and returns the active balance."""
    is_json = request.is_json or request.headers.get("X-Requested-With") == "XMLHttpRequest"
    success, message, current_balance = database.log_balance_check()

    if is_json:
        kpis = database.calculate_kpi_totals()
        transactions = database.get_all_transactions(limit=10)
        return jsonify({
            "success": success,
            "message": message,
            "current_balance": current_balance,
            "kpis": kpis,
            "transactions": transactions
        })

    flash(message, "info")
    return redirect(url_for("dashboard"))


# ==============================================================================
# ROUTE 5: MINI STATEMENT RECEIPT (GET /statement)
# ==============================================================================
@app.route("/statement", methods=["GET"])
def mini_statement():
    """
    Renders an official, printable ATM Mini-Statement Receipt page.
    Includes account details, recent transaction items, and session totals.
    """
    account = database.get_account_details()
    kpis = database.calculate_kpi_totals()
    # Fetch all transactions for receipt view
    transactions = database.get_all_transactions()

    return render_template(
        "statement.html",
        account=account,
        kpis=kpis,
        transactions=transactions,
        generated_at=database.get_current_timestamp()
    )


# ==============================================================================
# ROUTE 6: DEMO RESET ACCOUNT (POST /reset)
# ==============================================================================
@app.route("/reset", methods=["POST"])
def reset_account():
    """Resets the sample account back to initial ₹10,000 for college lab demos."""
    is_json = request.is_json or request.headers.get("X-Requested-With") == "XMLHttpRequest"
    success, message = database.reset_account_to_default()

    if is_json:
        account = database.get_account_details()
        kpis = database.calculate_kpi_totals()
        transactions = database.get_all_transactions(limit=10)
        return jsonify({
            "success": success,
            "message": message,
            "account": account,
            "kpis": kpis,
            "transactions": transactions
        })

    flash(message, "info")
    return redirect(url_for("dashboard"))


# ==============================================================================
# ROUTE 7: JSON API DATA ENDPOINT (GET /api/account)
# ==============================================================================
@app.route("/api/account", methods=["GET"])
def api_account_data():
    """REST endpoint returning live account details, KPIs, and transactions as JSON."""
    account = database.get_account_details()
    kpis = database.calculate_kpi_totals()
    transactions = database.get_all_transactions()
    return jsonify({
        "account": account,
        "kpis": kpis,
        "transactions": transactions
    })


# ==============================================================================
# ERROR HANDLERS (404 and 500)
# ==============================================================================
@app.errorhandler(404)
def page_not_found(e):
    """Custom 404 handler redirecting to dashboard with friendly alert."""
    flash("The requested page was not found. Redirected to dashboard.", "warning")
    return redirect(url_for("dashboard"))


@app.errorhandler(500)
def server_error(e):
    """Custom 500 internal server error handler."""
    flash("An unexpected banking server error occurred. Please try again.", "danger")
    return redirect(url_for("dashboard"))


# ==============================================================================
# PRODUCTION APPLICATION ENTRYPOINT
# ==============================================================================
if __name__ == "__main__":
    # Render and cloud platforms supply PORT via environment variables
    port = int(os.environ.get("PORT", 5000))
    debug_mode = os.environ.get("FLASK_DEBUG", "True").lower() in ("true", "1")
    app.run(host="0.0.0.0", port=port, debug=debug_mode)
