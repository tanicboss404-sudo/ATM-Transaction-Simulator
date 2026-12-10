/**
 * ==============================================================================
 * VERTEX APEX BANK - Frontend JavaScript Engine (Vanilla JS)
 * Handles client-side validation, AJAX API transactions, dynamic UI updates,
 * quick preset chips, and notification alerts.
 * ==============================================================================
 */

document.addEventListener("DOMContentLoaded", () => {
  // Elements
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
  const emptyTxRow = document.getElementById("emptyTxRow");

  // Format number as Indian Rupee (₹ 10,000.00)
  function formatCurrency(val) {
    const num = Number(val) || 0;
    return "₹ " + num.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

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

    // Smooth scroll into view if out of viewport
    alertContainer.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  // Quick preset amount buttons
  document.querySelectorAll(".preset-chip-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.getAttribute("data-amount");
      if (val && amountInput) {
        amountInput.value = val;
        amountInput.focus();
      }
    });
  });

  // Clear input button
  if (clearInputBtn && amountInput) {
    clearInputBtn.addEventListener("click", () => {
      amountInput.value = "";
      amountInput.focus();
    });
  }

  // Helper to update all live balance & KPI metrics on dashboard
  function updateDashboardUI(data) {
    if (data.new_balance !== undefined || data.current_balance !== undefined) {
      const bal = data.new_balance !== undefined ? data.new_balance : data.current_balance;
      const formatted = formatCurrency(bal);
      if (balanceDisplay) balanceDisplay.textContent = formatted;
      if (cardBalancePreview) cardBalancePreview.textContent = formatted;
    }

    if (data.kpis) {
      if (statDepositVal) statDepositVal.textContent = formatCurrency(data.kpis.total_deposited);
      if (statWithdrawVal) statWithdrawVal.textContent = formatCurrency(data.kpis.total_withdrawn);
      if (statTxCountVal) statTxCountVal.textContent = data.kpis.total_count;
    }

    // Refresh transaction table if transactions list provided
    if (data.transactions && transactionsTableBody) {
      renderTransactionsTable(data.transactions);
    }
  }

  // Render transactions dynamically into table
  function renderTransactionsTable(transactions) {
    if (!transactions || transactions.length === 0) {
      if (emptyTxRow) emptyTxRow.style.display = "";
      return;
    }

    if (emptyTxRow) emptyTxRow.style.display = "none";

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

  // Deposit Form Submission (AJAX with fallback)
  if (depositForm) {
    depositForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const amountVal = amountInput ? amountInput.value.trim() : "";

      if (!amountVal || isNaN(amountVal) || Number(amountVal) <= 0) {
        showAlert("Please enter a valid positive numerical amount to deposit.", "danger");
        return;
      }

      const submitBtn = depositForm.querySelector('button[type="submit"]');
      const originalText = submitBtn ? submitBtn.innerHTML : "";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<span class="spinner-border spinner-border-sm me-1"></span> Processing...`;
      }

      try {
        const response = await fetch("/deposit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Requested-With": "XMLHttpRequest"
          },
          body: JSON.stringify({ amount: amountVal })
        });

        const data = await response.json();

        if (response.ok && data.success) {
          showAlert(data.message, "success");
          updateDashboardUI(data);
          if (amountInput) amountInput.value = "";
        } else {
          showAlert(data.message || "Failed to complete deposit.", "danger");
        }
      } catch (err) {
        // In case of network error, fallback to traditional form submit
        console.warn("AJAX failed, falling back to form submit:", err);
        depositForm.submit();
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalText;
        }
      }
    });
  }

  // Withdraw Form Submission (AJAX with confirmation & fallback)
  if (withdrawForm) {
    withdrawForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const amountVal = amountInput ? amountInput.value.trim() : "";

      if (!amountVal || isNaN(amountVal) || Number(amountVal) <= 0) {
        showAlert("Please enter a valid positive numerical amount to withdraw.", "danger");
        return;
      }

      if (Number(amountVal) < 100) {
        showAlert("Minimum withdrawal amount at this ATM is ₹ 100.", "warning");
        return;
      }

      // Confirmation before dispensing cash
      const confirmed = window.confirm(
        `Confirm Cash Withdrawal:\nAre you sure you want to withdraw ₹ ${Number(amountVal).toLocaleString("en-IN", { minimumFractionDigits: 2 })}?`
      );
      if (!confirmed) return;

      const submitBtn = withdrawForm.querySelector('button[type="submit"]');
      const originalText = submitBtn ? submitBtn.innerHTML : "";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<span class="spinner-border spinner-border-sm me-1"></span> Dispensing...`;
      }

      try {
        const response = await fetch("/withdraw", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Requested-With": "XMLHttpRequest"
          },
          body: JSON.stringify({ amount: amountVal })
        });

        const data = await response.json();

        if (response.ok && data.success) {
          showAlert(data.message, "success");
          updateDashboardUI(data);
          if (amountInput) amountInput.value = "";
        } else {
          showAlert(data.message || "Transaction declined.", "danger");
        }
      } catch (err) {
        console.warn("AJAX failed, falling back to form submit:", err);
        withdrawForm.submit();
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalText;
        }
      }
    });
  }

  // Check Balance Handler
  async function triggerCheckBalance() {
    try {
      const response = await fetch("/check-balance", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "XMLHttpRequest"
        }
      });
      const data = await response.json();
      if (data.success) {
        showAlert(data.message, "info");
        updateDashboardUI(data);
      }
    } catch (err) {
      console.error("Check balance error:", err);
    }
  }

  if (checkBalanceBtn) checkBalanceBtn.addEventListener("click", triggerCheckBalance);
  if (checkBalanceBtnCard) checkBalanceBtnCard.addEventListener("click", triggerCheckBalance);

  // Demo Reset Account Handler
  if (resetAccountBtn) {
    resetAccountBtn.addEventListener("click", async () => {
      const confirmed = window.confirm(
        "Reset Demo Account:\nAre you sure you want to reset your account balance back to ₹ 10,000 and clear session history?"
      );
      if (!confirmed) return;

      try {
        const response = await fetch("/reset", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Requested-With": "XMLHttpRequest"
          }
        });
        const data = await response.json();
        if (data.success) {
          showAlert(data.message, "success");
          window.location.reload();
        }
      } catch (err) {
        console.error("Reset error:", err);
      }
    });
  }
});
