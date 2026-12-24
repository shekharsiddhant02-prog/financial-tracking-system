const STORAGE_KEY = "financialManagementTransactions";

const currencyFormatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
});

function getTransactions() {
    const savedTransactions = localStorage.getItem(STORAGE_KEY);

    if (!savedTransactions) {
        return [];
    }

    try {
        const transactions = JSON.parse(savedTransactions);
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

            if (!Number.isFinite(amount) || amount < 0) {
                return totals;
            }

            if (transaction.type === "income") {
                totals.income += amount;
            } else if (transaction.type === "expense") {
                totals.expenses += amount;
            }

            return totals;
        },
        { income: 0, expenses: 0 }
    );
}

function renderDashboard(transactions) {
    const totals = calculateTotals(transactions);
    const balance = totals.income - totals.expenses;

    document.getElementById("total-balance").textContent =
        formatCurrency(balance);
    document.getElementById("total-income").textContent =
        formatCurrency(totals.income);
    document.getElementById("total-expenses").textContent =
        formatCurrency(totals.expenses);
    document.getElementById("total-savings").textContent =
        formatCurrency(balance > 0 ? balance : 0);
}

function renderTransactions(transactions) {
    const transactionsSection = document.getElementById("transactions");

    if (!transactionsSection) {
        return;
    }

    const existingList = transactionsSection.querySelector("ul");
    const existingMessage = transactionsSection.querySelector("p");

    if (existingList) {
        existingList.remove();
    }
    if (existingMessage) {
        existingMessage.remove();
    }

    if (transactions.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No transactions available.";
        transactionsSection.appendChild(message);
        return;
    }

    const list = document.createElement("ul");

    transactions.forEach((transaction) => {
        const item = document.createElement("li");
        const amount = Number(transaction.amount);
        const sign = transaction.type === "income" ? "+" : "-";

        item.textContent =
            `${transaction.description || "Transaction"}: ` +
            `${sign}${formatCurrency(Number.isFinite(amount) ? amount : 0)}`;
        list.appendChild(item);
    });

    transactionsSection.appendChild(list);
}

function refreshDashboard() {
    const transactions = getTransactions();
    renderDashboard(transactions);
    renderTransactions(transactions);
}

function addTransaction(transaction) {
    if (
        !transaction ||
        !["income", "expense"].includes(transaction.type) ||
        !Number.isFinite(Number(transaction.amount)) ||
        Number(transaction.amount) < 0
    ) {
        throw new Error("A valid transaction type and amount are required.");
    }

    const transactions = getTransactions();
    transactions.push({
        type: transaction.type,
        amount: Number(transaction.amount),
        description: String(transaction.description || "").trim(),
    });
    saveTransactions(transactions);
    refreshDashboard();
}

function clearTransactions() {
    saveTransactions([]);
    refreshDashboard();
}

document.addEventListener("DOMContentLoaded", function () {
    if (getTransactions().length === 0) {
        addTransaction({
            type: "income",
            amount: 40000,
            description: "Salary",
        });
    } else {
        refreshDashboard();
    }
});

window.financialManagement = {
    addTransaction,
    clearTransactions,
    getTransactions,
    refreshDashboard,
};

function showPage(pageId) {
    document.querySelectorAll(".page").forEach((page) => {
        page.hidden = page.id !== pageId;
    });
    document.querySelectorAll("nav a").forEach((link) => {
        link.classList.toggle("active", link.dataset.page === pageId);
    });
}

function setupForm(formId, type) {
    const form = document.getElementById(formId);

    form.addEventListener("submit", (event) => {
        event.preventDefault(); // stop page reload
        addTransaction({
            type: type,
            amount: form.elements.amount.value,
            description: form.elements.description.value,
        });
        form.reset();
        showPage("dashboard-page"); // show the updated totals
    });
}

document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("nav a").forEach((link) => {
        link.addEventListener("click", (event) => {
            event.preventDefault();
            showPage(link.dataset.page);
        });
    });
    setupForm("income-form", "income");
    setupForm("expense-form", "expense");
});