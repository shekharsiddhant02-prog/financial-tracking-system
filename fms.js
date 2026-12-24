const STORAGE_KEY = "financialManagementTransactions";
const BUDGET_KEY = "financialManagementBudget";

const currencyFormatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
});

function getTransactions() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (!saved) return [];
        const transactions = JSON.parse(saved);
        return Array.isArray(transactions) ? transactions : [];
    } catch (error) {
        console.warn("Saved transactions could not be read.", error);
        return [];
    }
}

function saveTransactions(transactions) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function formatCurrency(amount) {
    return currencyFormatter.format(amount);
}

function calculateTotals(transactions) {
    return transactions.reduce(
        (totals, transaction) => {
            const amount = Number(transaction.amount);
            if (!Number.isFinite(amount) || amount < 0) return totals;
            if (transaction.type === "income") totals.income += amount;
            if (transaction.type === "expense") totals.expenses += amount;
            return totals;
        },
        { income: 0, expenses: 0 }
    );
}

function renderDashboard(transactions) {
    const totals = calculateTotals(transactions);
    const balance = totals.income - totals.expenses;

    document.getElementById("total-balance").textContent = formatCurrency(balance);
    document.getElementById("total-income").textContent = formatCurrency(totals.income);
    document.getElementById("total-expenses").textContent = formatCurrency(totals.expenses);
    document.getElementById("total-savings").textContent =
        formatCurrency(Math.max(balance, 0));

    const report = document.getElementById("report-details");
    if (report) {
        report.innerHTML = `
            <div class="summary-card"><h3>Net Balance</h3><p>${formatCurrency(balance)}</p></div>
            <div class="summary-card"><h3>Total Income</h3><p>${formatCurrency(totals.income)}</p></div>
            <div class="summary-card"><h3>Total Expenses</h3><p>${formatCurrency(totals.expenses)}</p></div>
        `;
    }
}

function renderTransactions(transactions) {
    const section = document.getElementById("transactions");
    if (!section) return;

    section.querySelectorAll("ul, p").forEach((element) => element.remove());

    if (transactions.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No transactions available.";
        section.appendChild(message);
        return;
    }

    const list = document.createElement("ul");
    transactions.slice().reverse().forEach((transaction) => {
        const item = document.createElement("li");
        const amount = Number(transaction.amount);
        const sign = transaction.type === "income" ? "+" : "-";
        item.textContent =
            `${transaction.description || "Transaction"}: ` +
            `${sign}${formatCurrency(Number.isFinite(amount) ? amount : 0)}`;
        list.appendChild(item);
    });
    section.appendChild(list);
}

function renderBudget() {
    const status = document.getElementById("budget-status");
    if (!status) return;

    const budget = Number(localStorage.getItem(BUDGET_KEY));
    const transactions = getTransactions();
    const totals = calculateTotals(transactions);

    if (!Number.isFinite(budget) || budget <= 0) {
        status.textContent = "No budget set.";
        return;
    }

    const remaining = budget - totals.expenses;
    status.textContent =
        `Budget: ${formatCurrency(budget)} | Spent: ${formatCurrency(totals.expenses)} | ` +
        `Remaining: ${formatCurrency(remaining)}`;
    status.style.color = remaining < 0 ? "#b91c1c" : "#166534";
}

function refreshDashboard() {
    const transactions = getTransactions();
    renderDashboard(transactions);
    renderTransactions(transactions);
    renderBudget();
}

function addTransaction(transaction) {
    const amount = Number(transaction && transaction.amount);
    if (
        !transaction ||
        !["income", "expense"].includes(transaction.type) ||
        !Number.isFinite(amount) ||
        amount <= 0
    ) {
        throw new Error("A valid positive transaction amount and type are required.");
    }

    const transactions = getTransactions();
    transactions.push({
        type: transaction.type,
        amount,
        description: String(transaction.description || "").trim(),
    });
    saveTransactions(transactions);
    refreshDashboard();
}

function clearTransactions() {
    saveTransactions([]);
    refreshDashboard();
}

function showPage(pageId) {
    document.querySelectorAll(".page").forEach((page) => {
        page.hidden = page.id !== pageId;
    });
    document.querySelectorAll("nav a").forEach((link) => {
        link.classList.toggle("active", link.dataset.page === pageId);
    });
}

function setupTransactionForm(formId, type) {
    const form = document.getElementById(formId);
    if (!form) return;

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        try {
            addTransaction({
                type,
                amount: form.elements.amount.value,
                description: form.elements.description.value,
            });
            form.reset();
            showPage("dashboard-page");
        } catch (error) {
            window.alert(error.message);
        }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("nav a").forEach((link) => {
        link.addEventListener("click", (event) => {
            event.preventDefault();
            showPage(link.dataset.page);
        });
    });

    setupTransactionForm("income-form", "income");
    setupTransactionForm("expense-form", "expense");

    const budgetForm = document.getElementById("budget-form");
    if (budgetForm) {
        const savedBudget = Number(localStorage.getItem(BUDGET_KEY));
        if (Number.isFinite(savedBudget) && savedBudget > 0) {
            budgetForm.elements.budget.value = savedBudget;
        }
        budgetForm.addEventListener("submit", (event) => {
            event.preventDefault();
            const budget = Number(budgetForm.elements.budget.value);
            if (!Number.isFinite(budget) || budget < 0) {
                window.alert("Enter a valid budget amount.");
                return;
            }
            localStorage.setItem(BUDGET_KEY, String(budget));
            budgetForm.reset();
            budgetForm.elements.budget.value = budget;
            renderBudget();
        });
    }

    const clearButton = document.getElementById("clear-transactions");
    if (clearButton) {
        clearButton.addEventListener("click", () => {
            if (window.confirm("Clear all saved transactions?")) {
                clearTransactions();
            }
        });
    }

    refreshDashboard();
    showPage("dashboard-page");
});

window.financialManagement = {
    addTransaction,
    clearTransactions,
    getTransactions,
    refreshDashboard,
};
