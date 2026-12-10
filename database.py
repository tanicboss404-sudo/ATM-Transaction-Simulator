"""
================================================================================
           COLLEGE LAB PROJECT: AUTOMATED ATM TRANSACTION SIMULATOR
                 Module: Database Layer (database.py)
================================================================================
Description:
  Handles all SQLite database operations using Python's built-in `sqlite3` module.
  Implements atomic transaction processing, input validation, and history logging.

Python Syllabus Concepts Demonstrated:
  1. Variables and Data Types (int, float, str, dict, list, bool)
  2. Database Operations (sqlite3 connect, cursor, execute, commit, rollback)
  3. Functions with docstrings, parameters, and return dictionaries
  4. Exception Handling (try-except blocks for database and logic errors)
  5. While Loop with Break Statement (summary calculation across records)
  6. Nested if-else conditions (balance verification and threshold checks)
================================================================================
"""

import sqlite3
import datetime
import os

# ==============================================================================
# SYLLABUS CONCEPT 1: VARIABLES AND DATA TYPES
# ==============================================================================
# Database file path configuration
DB_FILE_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "atm_bank.db")
DEFAULT_ACCOUNT_NUMBER = "XXXX-XXXX-4892"     # String data type
DEFAULT_HOLDER_NAME = "Nyan Mondal"           # String data type
INITIAL_ACCOUNT_BALANCE = 10000.0             # Float data type (Initial balance: ₹10,000)


def get_current_timestamp():
    """Returns the current date and time formatted as a human-readable string."""
    now = datetime.datetime.now()
    return now.strftime("%d-%m-%Y %H:%M:%S")


# ==============================================================================
# SYLLABUS CONCEPT 2: DATABASE OPERATIONS (SQLITE3)
# ==============================================================================
def get_db_connection():
    """
    Establishes and returns a connection to the SQLite database.
    Configures row_factory to sqlite3.Row to allow dictionary-like column access.
    """
    conn = sqlite3.connect(DB_FILE_PATH)
    conn.row_factory = sqlite3.Row
    # Enable foreign key constraints in SQLite
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def init_db():
    """
    Initializes the database tables if they do not already exist.
    Creates:
      1. 'accounts' table: stores account details and current balance.
      2. 'transactions' table: stores transaction log with timestamps.
    Seeds the default sample account with initial balance ₹10,000.
    """
    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        # Create accounts table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS accounts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                account_number TEXT UNIQUE NOT NULL,
                holder_name TEXT NOT NULL,
                balance REAL NOT NULL,
                created_at TEXT NOT NULL
            );
        """)

        # Create transactions table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS transactions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                account_number TEXT NOT NULL,
                type TEXT NOT NULL,
                amount REAL NOT NULL,
                balance_after REAL NOT NULL,
                timestamp TEXT NOT NULL,
                FOREIGN KEY (account_number) REFERENCES accounts (account_number)
            );
        """)

        # Check if the default account already exists
        cursor.execute(
            "SELECT * FROM accounts WHERE account_number = ?;",
            (DEFAULT_ACCOUNT_NUMBER,)
        )
        existing_account = cursor.fetchone()

        # Seed initial sample account if not present
        if existing_account is None:
            now_str = get_current_timestamp()
            cursor.execute(
                """
                INSERT INTO accounts (account_number, holder_name, balance, created_at)
                VALUES (?, ?, ?, ?);
                """,
                (DEFAULT_ACCOUNT_NUMBER, DEFAULT_HOLDER_NAME, INITIAL_ACCOUNT_BALANCE, now_str)
            )

            # Record initial 'Opening Balance' transaction log
            cursor.execute(
                """
                INSERT INTO transactions (account_number, type, amount, balance_after, timestamp)
                VALUES (?, ?, ?, ?, ?);
                """,
                (DEFAULT_ACCOUNT_NUMBER, "Opening Balance", 0.0, INITIAL_ACCOUNT_BALANCE, now_str)
            )
        elif existing_account["holder_name"] != DEFAULT_HOLDER_NAME:
            # Update demo account holder name while preserving balance and transaction history
            cursor.execute(
                "UPDATE accounts SET holder_name = ? WHERE account_number = ?;",
                (DEFAULT_HOLDER_NAME, DEFAULT_ACCOUNT_NUMBER)
            )

        conn.commit()
        conn.close()
        return True

    except sqlite3.Error as e:
        print(f"[Database Error in init_db]: {e}")
        return False


def get_account_details(account_number=DEFAULT_ACCOUNT_NUMBER):
    """
    Fetches account information as a Python dictionary.
    Returns:
      dict: {'account_number': str, 'holder_name': str, 'balance': float} or None
    """
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "SELECT account_number, holder_name, balance FROM accounts WHERE account_number = ?;",
            (account_number,)
        )
        row = cursor.fetchone()
        conn.close()

        if row:
            return {
                "account_number": row["account_number"],
                "holder_name": row["holder_name"],
                "balance": float(row["balance"])
            }
        return None

    except sqlite3.Error as e:
        print(f"[Database Error in get_account_details]: {e}")
        return None


def get_all_transactions(account_number=DEFAULT_ACCOUNT_NUMBER, limit=None):
    """
    Fetches transactions for the given account from newest to oldest.
    Returns a Python list of dictionaries.
    """
    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        if limit and isinstance(limit, int):
            cursor.execute(
                """
                SELECT id, type, amount, balance_after, timestamp
                FROM transactions
                WHERE account_number = ?
                ORDER BY id DESC
                LIMIT ?;
                """,
                (account_number, limit)
            )
        else:
            cursor.execute(
                """
                SELECT id, type, amount, balance_after, timestamp
                FROM transactions
                WHERE account_number = ?
                ORDER BY id DESC;
                """,
                (account_number,)
            )

        rows = cursor.fetchall()
        conn.close()

        # Concept: Convert SQLite rows to a Python List of Dictionaries
        transactions_list = []
        for r in rows:
            transactions_list.append({
                "id": r["id"],
                "type": r["type"],
                "amount": float(r["amount"]),
                "balance_after": float(r["balance_after"]),
                "timestamp": r["timestamp"]
            })
        return transactions_list

    except sqlite3.Error as e:
        print(f"[Database Error in get_all_transactions]: {e}")
        return []


# ==============================================================================
# SYLLABUS CONCEPT 5: WHILE LOOP WITH BREAK STATEMENT
# ==============================================================================
def calculate_kpi_totals(account_number=DEFAULT_ACCOUNT_NUMBER):
    """
    Demonstrates:
      - 'while' loop iterating over a list of transaction records
      - 'break' statement exiting the loop when index reaches the list length
      - Accumulating totals for deposits and withdrawals
    
    Returns:
      dict: {'total_deposited': float, 'total_withdrawn': float, 'total_count': int}
    """
    all_records = get_all_transactions(account_number)
    
    total_deposited = 0.0
    total_withdrawn = 0.0
    index = 0
    total_records = len(all_records)

    # Use a while loop with an exit condition using 'break'
    while True:
        # Check termination condition: reached end of the records list
        if index >= total_records:
            break  # Break statement used to terminate loop execution cleanly

        current_record = all_records[index]
        trans_type = current_record["type"]
        trans_amount = current_record["amount"]

        # Accumulate amounts based on transaction type
        if trans_type == "Deposit":
            total_deposited += trans_amount
        elif trans_type == "Withdrawal":
            total_withdrawn += trans_amount

        # Increment loop index
        index += 1

    return {
        "total_deposited": total_deposited,
        "total_withdrawn": total_withdrawn,
        "total_count": total_records
    }


# ==============================================================================
# SYLLABUS CONCEPT 3, 4 & 6: FUNCTIONS WITH NESTED IF-ELSE & EXCEPTION HANDLING
# ==============================================================================
def process_deposit(amount, account_number=DEFAULT_ACCOUNT_NUMBER):
    """
    Processes an account deposit with validation and atomic database commit.
    Demonstrates:
      - try-except block for exception handling
      - Nested if-else decision statements
      - Atomic transaction with commit & rollback
    
    Returns:
      tuple: (success: bool, message: str, new_balance: float or None)
    """
    # 1. Validation with try-except
    try:
        amount = float(amount)
    except (ValueError, TypeError):
        return False, "Invalid amount format! Please enter a valid numerical amount.", None

    # 2. Nested if-else conditions
    # Outer condition: Validate positive amount
    if amount > 0:
        # Nested condition: Check maximum ATM single deposit limit
        if amount <= 200000:
            conn = get_db_connection()
            try:
                cursor = conn.cursor()

                # Fetch current balance inside transaction
                cursor.execute(
                    "SELECT balance FROM accounts WHERE account_number = ?;",
                    (account_number,)
                )
                account_row = cursor.fetchone()

                if not account_row:
                    conn.close()
                    return False, "Account not found in banking system.", None

                current_balance = float(account_row["balance"])
                new_balance = current_balance + amount
                now_str = get_current_timestamp()

                # Update balance in accounts table
                cursor.execute(
                    "UPDATE accounts SET balance = ? WHERE account_number = ?;",
                    (new_balance, account_number)
                )

                # Insert transaction record in transactions table
                cursor.execute(
                    """
                    INSERT INTO transactions (account_number, type, amount, balance_after, timestamp)
                    VALUES (?, ?, ?, ?, ?);
                    """,
                    (account_number, "Deposit", amount, new_balance, now_str)
                )

                # Commit changes atomically
                conn.commit()
                conn.close()

                return True, f"₹ {amount:,.2f} deposited successfully! Updated Balance: ₹ {new_balance:,.2f}", new_balance

            except sqlite3.Error as e:
                conn.rollback()
                conn.close()
                return False, f"Database transaction failed: {e}", None
        else:
            return False, "Maximum deposit limit per ATM transaction is ₹ 2,00,000.", None
    else:
        # Amount is zero or negative
        if amount == 0:
            return False, "Deposit amount cannot be zero.", None
        else:
            return False, "Deposit amount cannot be negative.", None


def process_withdrawal(amount, account_number=DEFAULT_ACCOUNT_NUMBER):
    """
    Processes an account withdrawal with funds verification and atomic database commit.
    Demonstrates:
      - try-except block for exception handling
      - Nested if-else decision statements (checking positive amount, minimum denomination, sufficient funds)
      - Atomic transaction with commit & rollback
    
    Returns:
      tuple: (success: bool, message: str, new_balance: float or None)
    """
    # 1. Validation with try-except
    try:
        amount = float(amount)
    except (ValueError, TypeError):
        return False, "Invalid amount format! Please enter a valid numerical amount.", None

    # 2. Nested if-else conditions
    # Outer condition: Validate if amount is strictly greater than zero
    if amount > 0:
        # Nested condition 1: Check minimum ATM denomination (₹100)
        if amount >= 100:
            conn = get_db_connection()
            try:
                cursor = conn.cursor()

                # Fetch current balance
                cursor.execute(
                    "SELECT balance FROM accounts WHERE account_number = ?;",
                    (account_number,)
                )
                account_row = cursor.fetchone()

                if not account_row:
                    conn.close()
                    return False, "Account not found in banking system.", None

                current_balance = float(account_row["balance"])

                # Nested condition 2: Check if sufficient balance is available
                if amount <= current_balance:
                    new_balance = current_balance - amount
                    now_str = get_current_timestamp()

                    # Deduct balance
                    cursor.execute(
                        "UPDATE accounts SET balance = ? WHERE account_number = ?;",
                        (new_balance, account_number)
                    )

                    # Log transaction
                    cursor.execute(
                        """
                        INSERT INTO transactions (account_number, type, amount, balance_after, timestamp)
                        VALUES (?, ?, ?, ?, ?);
                        """,
                        (account_number, "Withdrawal", amount, new_balance, now_str)
                    )

                    conn.commit()
                    conn.close()

                    return True, f"Please collect your cash: ₹ {amount:,.2f}. Remaining Balance: ₹ {new_balance:,.2f}", new_balance
                else:
                    conn.close()
                    return False, f"Transaction Declined: Insufficient balance! Current Balance is ₹ {current_balance:,.2f}.", None

            except sqlite3.Error as e:
                conn.rollback()
                conn.close()
                return False, f"Database transaction failed: {e}", None
        else:
            return False, "Minimum withdrawal amount at this ATM is ₹ 100.", None
    else:
        # Zero or negative amount
        if amount == 0:
            return False, "Withdrawal amount cannot be zero.", None
        else:
            return False, "Withdrawal amount cannot be negative.", None


def log_balance_check(account_number=DEFAULT_ACCOUNT_NUMBER):
    """
    Logs a 'Check Balance' event in the transactions table and returns current balance.
    """
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT balance FROM accounts WHERE account_number = ?;", (account_number,))
        row = cursor.fetchone()
        if row:
            current_balance = float(row["balance"])
            now_str = get_current_timestamp()
            cursor.execute(
                """
                INSERT INTO transactions (account_number, type, amount, balance_after, timestamp)
                VALUES (?, ?, ?, ?, ?);
                """,
                (account_number, "Check Balance", 0.0, current_balance, now_str)
            )
            conn.commit()
            conn.close()
            return True, f"Account verified. Current available balance is ₹ {current_balance:,.2f}.", current_balance
        conn.close()
        return False, "Account not found.", None
    except sqlite3.Error as e:
        conn.close()
        return False, f"Database error: {e}", None


def reset_account_to_default(account_number=DEFAULT_ACCOUNT_NUMBER):
    """
    Utility function to reset account balance back to ₹10,000 for demonstration purposes.
    """
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        now_str = get_current_timestamp()
        cursor.execute(
            "UPDATE accounts SET balance = ? WHERE account_number = ?;",
            (INITIAL_ACCOUNT_BALANCE, account_number)
        )
        cursor.execute("DELETE FROM transactions WHERE account_number = ?;", (account_number,))
        cursor.execute(
            """
            INSERT INTO transactions (account_number, type, amount, balance_after, timestamp)
            VALUES (?, ?, ?, ?, ?);
            """,
            (account_number, "Opening Balance", 0.0, INITIAL_ACCOUNT_BALANCE, now_str)
        )
        conn.commit()
        conn.close()
        return True, "Account successfully reset to initial ₹10,000 balance."
    except sqlite3.Error as e:
        conn.rollback()
        conn.close()
        return False, f"Reset failed: {e}"


# Auto-initialize database when module is imported
init_db()
