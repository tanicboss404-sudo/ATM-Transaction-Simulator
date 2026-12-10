/**
 * ==============================================================================
 * VERTEX APEX BANK - Frontend-Only ATM Demo Engine (Vanilla JS + localStorage)
 * College Mini Project Demonstration (Not a real banking system)
 *
 * Manages all ATM operations purely in the visitor's browser using localStorage:
 *   - Initial ₹ 10,000.00 demo balance per visitor browser
 *   - Deposit validation & instant credit
 *   - Withdrawal validation (min ₹ 100, overdraft check, confirmation)
 *   - Refresh / Check Balance from localStorage
 *   - Live Transaction Passbook & Printable Mini-Statement Receipt hydration
 *   - Reset Demo with confirmation
 * ==============================================================================
 */

document.addEventListener("DOMContentLoaded", () => {
  // ----------------------------------------------------------------------------
  // 1. CONSTANTS & STORAGE CONFIGURATION
  // ----------------------------------------------------------------------------
  const STORAGE_KEY = "vertex_apex_atm_demo_v1";
  const INITIAL_BALANCE = 10000.0;
  const MAX_SINGLE_DEPOSIT = 200000.0;
  const MIN_WITHDRAWAL = 100.0;

  // Format date & time as DD-MM-YYYY HH:MM:SS
  function getCurrentTimestamp() {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return (
      `${pad(now.getDate())}-${pad(now.getMonth() + 1)}-${now.getFullYear()} ` +
      `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
    );
  }

  // Round to 2 decimal places to avoid floating-point drift
  function roundCurrency(value) {
    return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
  }

  // Format number as Indian Rupee (₹ 10,000.00)
  function formatCurrency(val) {
    const num = Number(val) || 0;
    return (
      "₹ " +
      num.toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })
    );
  }

  // Create fresh initial demo state for a new visitor or after Reset Demo
  function createDefaultState() {
    return {
      accountHolder: "Nyan Mondal",
      accountNumber: "XXXX-XXXX-4892",
      balance: INITIAL_BALANCE,
      totalDeposited: 0.0,
      totalWithdrawn: 0.0,
      totalTransactions: 1,
      nextTxId: 2,
      transactions: [
        {
          id: 1,
          type: "Opening Balance",
          amount: 0.0,
          balance_after: INITIAL_BALANCE,
          timestamp: getCurrentTimestamp()
        }
      ]
    };
  }

  // Save state safely to browser localStorage
  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error("Failed to save demo state to localStorage:", err);
      showAlert("Browser storage is unavailable or full. Changes may not persist.", "warning");
    }
  }

  // Load state safely from browser localStorage (initializes if missing/corrupt)
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const fresh = createDefaultState();
        saveState(fresh);
        return fresh;
      }

      const parsed = JSON.parse(raw);
      if (
        !parsed ||
        typeof parsed.balance !== "number" ||
        !Array.isArray(parsed.transactions)
      ) {
        const fresh = createDefaultState();
        saveState(fresh);
        return fresh;
      }

      // Normalize required fields
      return {
        accountHolder: parsed.accountHolder || "Nyan Mondal",
        accountNumber: parsed.accountNumber || "XXXX-XXXX-4892",
        balance: roundCurrency(parsed.balance),
        totalDeposited: roundCurrency(parsed.totalDeposited || 0),
        totalWithdrawn: roundCurrency(parsed.totalWithdrawn || 0),
        totalTransactions: Number(parsed.totalTransactions) || parsed.transactions.length,
        nextTxId: Number(parsed.nextTxId) || parsed.transactions.length + 1,
        transactions: parsed.transactions
      };
    } catch (err) {
      console.warn("Corrupted localStorage data detected; resetting demo state:", err);
      const fresh = createDefaultState();
      saveState(fresh);
      return fresh;
    }
  }

  // ----------------------------------------------------------------------------
  // 2. DASHBOARD DOM REFERENCES & UI RENDERERS
  // ----------------------------------------------------------------------------
  const amountInput = document.getElementById("amountInput");
  const clearInputBtn = document.getElementById("clearInputBtn");
  const depositForm = document.getElementById("depositForm");
  const withdrawForm = document.getElementById("withdrawForm");
  const checkBalanceBtn = document.getElementById("checkBalanceBtn");
  const checkBalanceBtnCard = document.getElementById("checkBalanceBtnCard");
  const resetAccountBtn = document.getElementById("resetAccountBtn");
  const alertContainer = document.getElementById("alertContainer");
  const balanceDisplay = document.getElementById("balanceDisplay");
  const cardBalancePreview = document.getElementById("cardBalancePreview");
  const statDepositVal = document.getElementById("statDepositVal");
  const statWithdrawVal = document.getElementById("statWithdrawVal");
  const statTxCountVal = document.getElementById("statTxCountVal");
  const transactionsTableBody = document.getElementById("transactionsTableBody");

  // Statement page DOM references (present on /statement)
  const statementGeneratedAt = document.getElementById("statementGeneratedAt");
  const statementHolderName = document.getElementById("statementHolderName");
  const statementAccountNumber = document.getElementById("statementAccountNumber");
  const statementTotalDeposited = document.getElementById("statementTotalDeposited");
  const statementTotalWithdrawn = document.getElementById("statementTotalWithdrawn");
  const statementCurrentBalance = document.getElementById("statementCurrentBalance");
  const statementTableBody = document.getElementById("statementTableBody");

  // Display modern dismissible alert notification
  function showAlert(message, type = "info") {
    if (!alertContainer) return;

    const alertTypes = {
      success: { bg: "alert-success", icon: "bi-check-circle-fill", title: "Success" },
      danger:  { bg: "alert-danger",  icon: "bi-exclamation-triangle-fill", title: "Error" },
      warning: { bg: "alert-warning", icon: "bi-exclamation-circle-fill", title: "Notice" },
      info:    { bg: "alert-primary", icon: "bi-info-circle-fill", title: "Information" }
    };

    const style = alertTypes[type] || alertTypes.info;

    alertContainer.innerHTML = `
      <div class="alert ${style.bg} alert-dismissible fade show d-flex align-items-center shadow-sm" role="alert">
        <i class="bi ${style.icon} fs-5 me-2"></i>
        <div class="flex-grow-1">
          <strong>${style.title}:</strong> ${message}
        </div>
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
      </div>
    `;

    alertContainer.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  // Render transactions dynamically into the Dashboard Passbook Table
  function renderTransactionsTable(transactions) {
    if (!transactionsTableBody) return;

    if (!transactions || transactions.length === 0) {
      transactionsTableBody.innerHTML = `
        <tr id="emptyTxRow">
          <td colspan="5" class="text-center py-4 text-muted">
            <i class="bi bi-inbox fs-2 d-block mb-1 text-secondary"></i>
            No transactions recorded yet in this session.
          </td>
        </tr>
      `;
      return;
    }

    let html = "";
    transactions.forEach((tx) => {
      let badgeClass = "badge-type-opening";
      let amountFormatted = "—";
      let textClass = "text-secondary";

      if (tx.type === "Deposit") {
        badgeClass = "badge-type-deposit";
        amountFormatted = "+ " + formatCurrency(tx.amount);
        textClass = "text-success fw-bold";
      } else if (tx.type === "Withdrawal") {
        badgeClass = "badge-type-withdraw";
        amountFormatted = "- " + formatCurrency(tx.amount);
        textClass = "text-danger fw-bold";
      } else if (tx.type === "Check Balance") {
        badgeClass = "badge-type-check";
        amountFormatted = "—";
        textClass = "text-primary";
      }

      html += `
        <tr>
          <td class="text-muted fw-semibold">#${String(tx.id).padStart(3, "0")}</td>
          <td class="small text-muted">${tx.timestamp}</td>
          <td><span class="badge ${badgeClass} px-2 py-1">${tx.type}</span></td>
          <td class="text-end ${textClass}">${amountFormatted}</td>
          <td class="text-end fw-semibold">${formatCurrency(tx.balance_after)}</td>
        </tr>
      `;
    });

    transactionsTableBody.innerHTML = html;
  }

  // Update all live balance, KPI metrics, and passbook on the main dashboard
  function updateDashboardUI(state) {
    const formattedBalance = formatCurrency(state.balance);
    if (balanceDisplay) balanceDisplay.textContent = formattedBalance;
    if (cardBalancePreview) cardBalancePreview.textContent = formattedBalance;

    if (statDepositVal) statDepositVal.textContent = formatCurrency(state.totalDeposited);
    if (statWithdrawVal) statWithdrawVal.textContent = formatCurrency(state.totalWithdrawn);
    if (statTxCountVal) statTxCountVal.textContent = String(state.totalTransactions);

    renderTransactionsTable(state.transactions);
  }

  // Render the Printable Mini-Statement Receipt page (/statement) from localStorage
  function renderMiniStatementUI(state) {
    if (!statementTableBody) return;

    if (statementGeneratedAt) statementGeneratedAt.textContent = getCurrentTimestamp();
    if (statementHolderName) statementHolderName.textContent = state.accountHolder;
    if (statementAccountNumber) statementAccountNumber.textContent = state.accountNumber;
    if (statementTotalDeposited) statementTotalDeposited.textContent = formatCurrency(state.totalDeposited);
    if (statementTotalWithdrawn) statementTotalWithdrawn.textContent = formatCurrency(state.totalWithdrawn);
    if (statementCurrentBalance) statementCurrentBalance.textContent = formatCurrency(state.balance);

    if (!state.transactions || state.transactions.length === 0) {
      statementTableBody.innerHTML = `
        <tr>
          <td colspan="5" class="text-center py-3 text-muted small">No transactions recorded yet.</td>
        </tr>
      `;
      return;
    }

    let html = "";
    state.transactions.forEach((tx) => {
      let typeTextClass = "text-primary";
      let amountTextClass = "text-secondary";
      let amountFormatted = "—";

      if (tx.type === "Deposit") {
        typeTextClass = "text-success";
        amountTextClass = "text-success";
        amountFormatted = "+ " + formatCurrency(tx.amount);
      } else if (tx.type === "Withdrawal") {
        typeTextClass = "text-danger";
        amountTextClass = "text-danger";
        amountFormatted = "- " + formatCurrency(tx.amount);
      }

      html += `
        <tr>
          <td class="text-muted font-monospace small">#${String(tx.id).padStart(3, "0")}</td>
          <td class="small text-muted">${tx.timestamp}</td>
          <td>
            <span class="fw-semibold small ${typeTextClass}">${tx.type}</span>
          </td>
          <td class="text-end fw-bold small ${amountTextClass}">${amountFormatted}</td>
          <td class="text-end fw-semibold small font-monospace">${formatCurrency(tx.balance_after)}</td>
        </tr>
      `;
    });

    statementTableBody.innerHTML = html;
  }

  // ----------------------------------------------------------------------------
  // 3. INITIALIZE PAGE FROM LOCALSTORAGE
  // ----------------------------------------------------------------------------
  const initialState = loadState();
  updateDashboardUI(initialState);
  renderMiniStatementUI(initialState);

  // Sync across tabs if user keeps dashboard & statement open in same browser
  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY) {
      const updated = loadState();
      updateDashboardUI(updated);
      renderMiniStatementUI(updated);
    }
  });

  // ----------------------------------------------------------------------------
  // 4. INPUT CONTROLS & QUICK PRESET CHIPS
  // ----------------------------------------------------------------------------
  document.querySelectorAll(".preset-chip-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.getAttribute("data-amount");
      if (val && amountInput) {
        amountInput.value = val;
        amountInput.focus();
      }
    });
  });

  if (clearInputBtn && amountInput) {
    clearInputBtn.addEventListener("click", () => {
      amountInput.value = "";
      amountInput.focus();
    });
  }

  // ----------------------------------------------------------------------------
  // 5. DEPOSIT FUNDS (Pure Frontend + localStorage)
  // ----------------------------------------------------------------------------
  if (depositForm) {
    depositForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const rawVal = amountInput ? amountInput.value.trim() : "";

      if (rawVal === "" || isNaN(rawVal)) {
        showAlert("Please enter a valid numerical amount to deposit.", "danger");
        return;
      }

      const amount = roundCurrency(parseFloat(rawVal));

      if (amount <= 0) {
        showAlert(
          amount === 0
            ? "Deposit amount cannot be zero."
            : "Deposit amount cannot be negative.",
          "danger"
        );
        return;
      }

      if (amount > MAX_SINGLE_DEPOSIT) {
        showAlert("Maximum deposit limit per ATM transaction is ₹ 2,00,000.", "danger");
        return;
      }

      const state = loadState();
      state.balance = roundCurrency(state.balance + amount);
      state.totalDeposited = roundCurrency(state.totalDeposited + amount);
      state.totalTransactions += 1;

      state.transactions.unshift({
        id: state.nextTxId,
        type: "Deposit",
        amount: amount,
        balance_after: state.balance,
        timestamp: getCurrentTimestamp()
      });
      state.nextTxId += 1;

      saveState(state);
      updateDashboardUI(state);
      if (amountInput) amountInput.value = "";

      showAlert(
        `${formatCurrency(amount)} deposited successfully! Updated Balance: ${formatCurrency(state.balance)}`,
        "success"
      );
    });
  }

  // ----------------------------------------------------------------------------
  // 6. WITHDRAW CASH (Pure Frontend + localStorage)
  // ----------------------------------------------------------------------------
  if (withdrawForm) {
    withdrawForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const rawVal = amountInput ? amountInput.value.trim() : "";

      if (rawVal === "" || isNaN(rawVal)) {
        showAlert("Please enter a valid numerical amount to withdraw.", "danger");
        return;
      }

      const amount = roundCurrency(parseFloat(rawVal));

      if (amount <= 0) {
        showAlert(
          amount === 0
            ? "Withdrawal amount cannot be zero."
            : "Withdrawal amount cannot be negative.",
          "danger"
        );
        return;
      }

      if (amount < MIN_WITHDRAWAL) {
        showAlert("Minimum withdrawal amount at this ATM is ₹ 100.", "warning");
        return;
      }

      const state = loadState();

      if (amount > state.balance) {
        showAlert(
          `Transaction Declined: Insufficient balance! Current Balance is ${formatCurrency(state.balance)}.`,
          "danger"
        );
        return;
      }

      const confirmed = window.confirm(
        `Confirm Cash Withdrawal:\nAre you sure you want to withdraw ${formatCurrency(amount)}?`
      );
      if (!confirmed) return;

      state.balance = roundCurrency(state.balance - amount);
      state.totalWithdrawn = roundCurrency(state.totalWithdrawn + amount);
      state.totalTransactions += 1;

      state.transactions.unshift({
        id: state.nextTxId,
        type: "Withdrawal",
        amount: amount,
        balance_after: state.balance,
        timestamp: getCurrentTimestamp()
      });
      state.nextTxId += 1;

      saveState(state);
      updateDashboardUI(state);
      if (amountInput) amountInput.value = "";

      showAlert(
        `Please collect your cash: ${formatCurrency(amount)}. Remaining Balance: ${formatCurrency(state.balance)}`,
        "success"
      );
    });
  }

  // ----------------------------------------------------------------------------
  // 7. REFRESH / CHECK BALANCE (Reloads directly from localStorage, zero DB writes)
  // ----------------------------------------------------------------------------
  function handleRefreshBalance(messagePrefix) {
    const state = loadState();
    updateDashboardUI(state);
    showAlert(
      `${messagePrefix} Current available balance is ${formatCurrency(state.balance)}.`,
      "info"
    );
  }

  if (checkBalanceBtn) {
    checkBalanceBtn.addEventListener("click", () => {
      handleRefreshBalance("Balance refreshed from browser storage.");
    });
  }

  if (checkBalanceBtnCard) {
    checkBalanceBtnCard.addEventListener("click", () => {
      handleRefreshBalance("Account verified.");
    });
  }

  // ----------------------------------------------------------------------------
  // 8. RESET DEMO (Restores ₹ 10,000.00 initial demo state in localStorage)
  // ----------------------------------------------------------------------------
  if (resetAccountBtn) {
    resetAccountBtn.addEventListener("click", () => {
      const confirmed = window.confirm(
        "Reset Demo Account:\nAre you sure you want to reset your account balance back to ₹ 10,000.00 and clear session history?"
      );
      if (!confirmed) return;

      const freshState = createDefaultState();
      saveState(freshState);
      updateDashboardUI(freshState);
      if (amountInput) amountInput.value = "";

      showAlert(
        "Demo account successfully reset to initial ₹ 10,000.00 balance.",
        "success"
      );
    });
  }
});
