// =====================================
// ANANTAX BANK - BANKING SIMULATOR
// =====================================

const STORAGE_KEY = "anantax_bank_demo_v1";

let bankData = JSON.parse(
    localStorage.getItem(STORAGE_KEY) || "null"
);

if (!bankData) {
    bankData = {
        nextAccount: 1002,
        accounts: [
            {
                accountNo: 1001,
                name: "Demo Customer",
                balance: 10000,
                transactions: []
            }
        ]
    };
    saveData();
}

let currentAccount = null;

// SAVE DATA
function saveData() {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(bankData)
    );
}

// FIND ACCOUNT
function findAccount(accountNo) {
    return bankData.accounts.find(
        account => account.accountNo === Number(accountNo)
    );
}

// CURRENT ACCOUNT
function getCurrentAccount() {
    return findAccount(currentAccount);
}

// CURRENCY FORMAT
function money(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
}

// SHOW MESSAGE
function showMessage(message) {
    const box = document.getElementById("message");

    box.textContent = message;
    box.style.display = "block";

    setTimeout(() => {
        box.style.display = "none";
    }, 3000);
}

// NAVIGATION
function showPage(pageName) {
    if (!currentAccount) return;

    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    document.getElementById(pageName).classList.add("active");

    document.querySelectorAll(".nav-btn").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === pageName
        );
    });

    const titles = {
        dashboard: "Dashboard",
        accounts: "My Accounts",
        transfer: "Transfer Money",
        transactions: "Transactions",
        profile: "My Profile"
    };

    document.getElementById("pageTitle").textContent =
        titles[pageName];

    renderData();
}

// NAVIGATION BUTTONS
document.querySelectorAll("[data-page]").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.page);
    });
});

// LOGIN / REGISTER
document.getElementById("loginBtn").addEventListener("click", () => {

    const name = document.getElementById("loginName")
        .value.trim();

    if (name.length < 2) {
        showMessage("Please enter a valid name.");
        return;
    }

    // Find existing demo account by name
    let account = bankData.accounts.find(
        item => item.name.toLowerCase() === name.toLowerCase()
    );

    // Create a new demo account if needed
    if (!account) {
        account = {
            accountNo: bankData.nextAccount++,
            name: name,
            balance: 0,
            transactions: []
        };

        bankData.accounts.push(account);
        saveData();
        showMessage("Demo account created successfully!");
    } else {
        showMessage("Welcome back!");
    }

    currentAccount = account.accountNo;

    document.getElementById("login").classList.remove("active");
    document.getElementById("dashboard").classList.add("active");

    document.getElementById("pageTitle").textContent = "Dashboard";

    document.querySelectorAll(".nav-btn").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === "dashboard"
        );
    });

    renderData();
});

// ADD TRANSACTION
function addTransaction(account, type, amount, description) {

    const transaction = {
        id: "TXN" + Date.now() + Math.floor(Math.random() * 1000),
        type: type,
        amount: amount,
        description: description,
        date: new Date().toLocaleString("en-IN"),
        status: "Successful"
    };

    account.transactions.unshift(transaction);
}

// DEPOSIT
document.getElementById("depositBtn").addEventListener("click", () => {

    const account = getCurrentAccount();
    const amount = Number(
        document.getElementById("depositAmount").value
    );

    if (!Number.isFinite(amount) || amount <= 0 ||
        amount > 10000000) {
        showMessage("Enter a valid demo deposit amount.");
        return;
    }

    account.balance = Math.round(
        (account.balance + amount) * 100
    ) / 100;

    addTransaction(
        account,
        "Deposit",
        amount,
        "Money deposited"
    );

    saveData();

    document.getElementById("depositAmount").value = "";

    showMessage("Deposit successful!");
    renderData();
});

// WITHDRAW
document.getElementById("withdrawBtn").addEventListener("click", () => {

    const account = getCurrentAccount();
    const amount = Number(
        document.getElementById("withdrawAmount").value
    );

    if (!Number.isFinite(amount) || amount <= 0) {
        showMessage("Enter a valid withdrawal amount.");
        return;
    }

    if (amount > account.balance) {
        showMessage("Insufficient demo balance!");
        return;
    }

    account.balance = Math.round(
        (account.balance - amount) * 100
    ) / 100;

    addTransaction(
        account,
        "Withdrawal",
        amount,
        "Money withdrawn"
    );

    saveData();

    document.getElementById("withdrawAmount").value = "";

    showMessage("Withdrawal successful!");
    renderData();
});

// TRANSFER
document.getElementById("transferBtn").addEventListener("click", () => {

    const sender = getCurrentAccount();

    const receiverNo = Number(
        document.getElementById("receiverAccount").value
    );

    const amount = Number(
        document.getElementById("transferAmount").value
    );

    const receiver = findAccount(receiverNo);

    if (!Number.isSafeInteger(receiverNo) || !receiver) {
        showMessage("Receiver demo account not found!");
        return;
    }

    if (receiver.accountNo === sender.accountNo) {
        showMessage("Cannot transfer to your own account!");
        return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
        showMessage("Enter a valid amount!");
        return;
    }

    if (amount > sender.balance) {
        showMessage("Insufficient demo balance!");
        return;
    }

    // Update both accounts
    sender.balance = Math.round(
        (sender.balance - amount) * 100
    ) / 100;

    receiver.balance = Math.round(
        (receiver.balance + amount) * 100
    ) / 100;

    addTransaction(
        sender,
        "Transfer Sent",
        amount,
        "To account " + receiver.accountNo
    );

    addTransaction(
        receiver,
        "Transfer Received",
        amount,
        "From account " + sender.accountNo
    );

    saveData();

    document.getElementById("receiverAccount").value = "";
    document.getElementById("transferAmount").value = "";

    showMessage("Demo transfer successful!");
    renderData();
});

// UPDATE PROFILE
document.getElementById("saveProfile").addEventListener("click", () => {

    const account = getCurrentAccount();

    const name = document.getElementById("profileName")
        .value.trim();

    if (name.length < 2) {
        showMessage("Enter a valid customer name.");
        return;
    }

    const duplicate = bankData.accounts.find(
        item => item.accountNo !== account.accountNo &&
        item.name.toLowerCase() === name.toLowerCase()
    );

    if (duplicate) {
        showMessage("Another demo account uses this name.");
        return;
    }

    account.name = name;

    saveData();
    renderData();

    showMessage("Profile updated successfully!");
});

// RENDER TRANSACTIONS
function transactionRows(transactions, showId) {

    if (transactions.length === 0) {
        return `<tr><td colspan="${showId ? 5 : 4}">
            No transactions found.
        </td></tr>`;
    }

    return transactions.map(transaction => `
        <tr>
            ${showId ? `<td>${transaction.id}</td>` : ""}
            <td>${transaction.type}</td>
            <td>${money(transaction.amount)}</td>
            <td>${transaction.date}</td>
            <td class="status">${transaction.status}</td>
        </tr>
    `).join("");
}

// RENDER DASHBOARD
function renderData() {

    const account = getCurrentAccount();

    if (!account) return;

    document.getElementById("headerName").textContent =
        account.name;

    document.getElementById("welcomeName").textContent =
        account.name;

    document.getElementById("accountHolder").textContent =
        account.name;

    document.getElementById("totalBalance").textContent =
        money(account.balance);

    document.getElementById("accountBalance").textContent =
        money(account.balance);

    document.getElementById("accountNumber").textContent =
        account.accountNo;

    document.getElementById("accountNumber2").textContent =
        account.accountNo;

    document.getElementById("totalTransactions").textContent =
        account.transactions.length;

    document.getElementById("profileName").value =
        account.name;

    document.getElementById("profileAccount").value =
        account.accountNo;

    document.getElementById("recentTransactions").innerHTML =
        transactionRows(account.transactions.slice(0, 5), false);

    document.getElementById("allTransactions").innerHTML =
        transactionRows(account.transactions, true);
}

// LOGOUT
document.getElementById("logoutBtn").addEventListener("click", () => {

    currentAccount = null;

    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    document.getElementById("login").classList.add("active");

    document.getElementById("loginName").value = "";

    showMessage("You have exited demo banking.");
});
// INITIALIZE LOGIN PAGE
document.getElementById("login").classList.add("active");