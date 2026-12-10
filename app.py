"""
================================================================================
           COLLEGE MINI PROJECT: AUTOMATED ATM TRANSACTION SIMULATOR
                 Module: Flask Web Server (app.py)
================================================================================
Description:
  Lightweight Flask web server that serves the frontend-only ATM demo
  dashboard (index.html), printable mini-statement receipt (statement.html),
  and static CSS/JS assets.

  All ATM transaction operations (deposit, withdrawal, balance refresh,
  transaction history, KPI statistics, and demo reset) run completely in the
  visitor's browser using JavaScript and localStorage—with zero server-side
  database writes, making it 100% compatible with Vercel serverless hosting.
================================================================================
"""

import os
from flask import Flask, render_template, redirect, url_for
from werkzeug.middleware.proxy_fix import ProxyFix

# Initialize Flask application
app = Flask(__name__)

# Respect reverse-proxy headers (HTTPS / Host) on Vercel and cloud platforms
app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1, x_proto=1, x_host=1)

# Demo account metadata (displayed on initial render; live state lives in browser localStorage)
DEMO_ACCOUNT = {
    "account_number": "XXXX-XXXX-4892",
    "holder_name": "Nyan Mondal",
    "balance": 10000.0
}

DEMO_KPIS = {
    "total_deposited": 0.0,
    "total_withdrawn": 0.0,
    "total_count": 1
}


# ==============================================================================
# ROUTE 1: MAIN ATM DEMO DASHBOARD (GET /)
# ==============================================================================
@app.route("/", methods=["GET"])
def dashboard():
    """Renders the responsive frontend ATM demo dashboard."""
    return render_template(
        "index.html",
        account=DEMO_ACCOUNT,
        kpis=DEMO_KPIS,
        transactions=[]
    )


# ==============================================================================
# ROUTE 2: PRINTABLE MINI-STATEMENT RECEIPT (GET /statement)
# ==============================================================================
@app.route("/statement", methods=["GET"])
def mini_statement():
    """Renders the printable ATM mini-statement receipt (hydrated from localStorage)."""
    return render_template(
        "statement.html",
        account=DEMO_ACCOUNT,
        kpis=DEMO_KPIS,
        transactions=[],
        generated_at=""
    )


@app.route("/favicon.ico")
def favicon():
    """Avoids unnecessary 404 requests when browsers ask for /favicon.ico."""
    return ("", 204)


# ==============================================================================
# ERROR HANDLERS (404 and 500)
# ==============================================================================
@app.errorhandler(404)
def page_not_found(e):
    """Redirects unknown paths cleanly back to the main dashboard."""
    return redirect(url_for("dashboard"))


@app.errorhandler(500)
def server_error(e):
    """Redirects gracefully on unexpected server errors."""
    return redirect(url_for("dashboard"))


# ==============================================================================
# APPLICATION ENTRYPOINT
# ==============================================================================
if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    debug_mode = os.environ.get("FLASK_DEBUG", "False").lower() in ("true", "1")
    app.run(host="0.0.0.0", port=port, debug=debug_mode)
