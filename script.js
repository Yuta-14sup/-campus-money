let toastQueue = [];
let isToastShowing = false;
// 復元するバックアップファイル
let restoreFile = null;
// 取引データ
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let expenseChart;
let trendChart;

// 予算データ
let budgets = JSON.parse(localStorage.getItem("budgets")) || {};
// 節約目標データを保存・読み込み
let savingGoals = JSON.parse(localStorage.getItem("savingGoals")) || {};
// 予算通知の管理
let lastBudgetAlert = "";

// 現在の年月
const today = new Date();
const currentMonth =
    today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0");

// 最後に選択した年月を保存・読み込み
const savedMonth = localStorage.getItem("selectedMonth");

document.getElementById("month").value = savedMonth || currentMonth;

// 年月を変更したら保存
document.getElementById("month").addEventListener("change", function() {
    localStorage.setItem("selectedMonth", this.value);
});


// カテゴリー設定
const typeSelect = document.getElementById("type");
const categorySelect = document.getElementById("category");

const incomeCategories = [
    "アルバイト代",
    "お小遣い",
    "奨学金",
    "臨時収入",
    "その他"
];

const expenseCategories = [
    "食費",
    "交通費",
    "娯楽費",
    "生活費",
    "交際費",
    "ファッション",
    "その他"
];

function updateCategories() {
    const categories = typeSelect.value === "income"
        ? incomeCategories
        : expenseCategories;

    categorySelect.innerHTML = "";

    categories.forEach(category => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        categorySelect.appendChild(option);
    });
}

typeSelect.addEventListener("change", updateCategories);
updateCategories();


// 取引を追加する
function addTransaction() {
    const type = document.getElementById("type").value;
    const category = document.getElementById("category").value;
    const amount = Number(document.getElementById("amount").value);

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("正しい金額を入力してください");
        return;
    }

const selectedMonth = document.getElementById("month").value;

transactions.push({
    type: type,
    category: category,
    amount: amount,
    date: selectedMonth + "-01"
});

 saveData();

if (type === "income") {
    showToast(category + "を登録しました！");
} else {
    showToast(category + "を登録しました！");
}

updateDisplay();

document.getElementById("amount").value = "";
}


// 取引データを保存する
function saveData() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}


// 予算を設定・変更する
function saveBudget() {
    const category = document.getElementById("budgetCategory").value;
    const amount = Number(document.getElementById("budgetAmount").value);

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("正しい予算金額を入力してください");
        return;
    }

    const isUpdate = budgets[category] !== undefined;

    budgets[category] = amount;

    localStorage.setItem("budgets", JSON.stringify(budgets));

    document.getElementById("budgetAmount").value = "";

    updateBudgetDisplay();

    if (isUpdate) {
        showToast(category + "の予算を変更しました！");
    } else {
        showToast(category + "の予算を設定しました！");
    }
}
// 月間予算を削除する
function deleteBudget() {
    const category = document.getElementById("budgetCategory").value;

    if (budgets[category] === undefined) {
        showToast("削除する予算がありません");
        return;
    }

    deleteTargetType = "budget";
    deleteTargetCategory = category;

    document.getElementById("deleteModal").style.display = "flex";

    document.querySelector("#deleteModal h3").textContent =
        "予算を削除しますか？";

    document.querySelector("#deleteModal p").textContent =
        category + "の予算を削除します。";
}
// 節約目標を設定・変更する
function saveSavingGoal() {
const selectedMonth = document.getElementById("month").value;
const amount = Number(document.getElementById("savingGoalAmount").value);

if (!Number.isFinite(amount) || amount <= 0) {
    alert("正しい目標金額を入力してください");
    return;
}

const isUpdate = savingGoals[selectedMonth] !== undefined;

savingGoals[selectedMonth] = amount;

localStorage.setItem("savingGoals", JSON.stringify(savingGoals));

document.getElementById("savingGoalAmount").value = "";

updateSavingGoal();

if (isUpdate) {
    showToast("節約目標を変更しました！");
} else {
    showToast("節約目標を設定しました！");
}

}
// 節約目標を削除する
function deleteSavingGoal() {
    const selectedMonth = document.getElementById("month").value;

    if (savingGoals[selectedMonth] === undefined) {
        showToast("削除する目標がありません");
        return;
    }

    deleteTargetType = "savingGoal";
    deleteTargetMonth = selectedMonth;

    document.getElementById("deleteModal").style.display = "flex";

    document.querySelector("#deleteModal h3").textContent =
        "節約目標を削除しますか？";

    document.querySelector("#deleteModal p").textContent =
        "この月の節約目標を削除します。";
}

// 予算の使用状況を表示する
function updateBudgetDisplay() {
    const category = document.getElementById("budgetCategory").value;
    const selectedMonth = document.getElementById("month").value;

    const budget = budgets[category] || 0;
document.getElementById("budgetAmount").value =
    budget > 0 ? budget : "";
    const used = transactions
        .filter(transaction =>
            transaction.type === "expense" &&
            transaction.category === category &&
            transaction.date &&
            transaction.date.slice(0, 7) === selectedMonth
        )
        .reduce((total, transaction) => total + transaction.amount, 0);

    const remaining = budget - used;

    document.getElementById("budgetLimit").textContent =
        budget.toLocaleString() + "円";

    document.getElementById("budgetUsed").textContent =
        used.toLocaleString() + "円";

    document.getElementById("budgetRemaining").textContent =
        remaining.toLocaleString() + "円";

    const percentage = budget > 0
        ? (used / budget) * 100
        : 0;
// 予算超過時の通知
const alertKey = selectedMonth + "-" + category;

if (percentage >= 100 && lastBudgetAlert !== alertKey) {
    showToast("🚨 " + category + "の予算を超えました！");
    lastBudgetAlert = alertKey;
}
    document.getElementById("budgetProgress").style.width =
        Math.min(percentage, 100) + "%";
// 予算の使用率に応じて進捗バーの色を変更
const budgetProgress = document.getElementById("budgetProgress");

if (percentage >= 100) {
    budgetProgress.style.backgroundColor = "#d64545";
} else if (percentage >= 80) {
    budgetProgress.style.backgroundColor = "#e67e22";
} else {
    budgetProgress.style.backgroundColor = "#27845b";
}
    const budgetMessage = document.getElementById("budgetMessage");

if (budget === 0) {
    budgetMessage.textContent = "まずは予算を設定しましょう";
    budgetMessage.style.color = "#777777";

} else if (percentage >= 100) {
    budgetMessage.textContent = "🚨 予算を超えています！";
    budgetMessage.style.color = "#d64545";

} else if (percentage >= 80) {
    budgetMessage.textContent =
        "⚠️ 予算の残りは" + Math.round(100 - percentage) + "%です！";
    budgetMessage.style.color = "#e67e22";

} else {
    budgetMessage.textContent =
        "予算の約" + Math.round(percentage) + "%を使用しています";
    budgetMessage.style.color = "#27845b";
}
}
// 節約目標の進捗を表示する
function updateSavingGoal() {
    const selectedMonth = document.getElementById("month").value;

    const goal = savingGoals[selectedMonth] || 0;
document.getElementById("savingGoalAmount").value =
    goal > 0 ? goal : "";
    const used = transactions
        .filter(transaction =>
            transaction.type === "expense" &&
            transaction.date &&
            transaction.date.slice(0, 7) === selectedMonth
        )
        .reduce((total, transaction) => total + transaction.amount, 0);

    const remaining = goal - used;

    const percentage = goal > 0
        ? (used / goal) * 100
        : 0;

    document.getElementById("savingGoalLimit").textContent =
        goal.toLocaleString() + "円";

    document.getElementById("savingGoalUsed").textContent =
        used.toLocaleString() + "円";

    document.getElementById("savingGoalRemaining").textContent =
        remaining.toLocaleString() + "円";

    document.getElementById("savingGoalProgress").style.width =
        Math.min(percentage, 100) + "%";
// 使用率に応じて進捗バーの色を変更
const progressBar = document.getElementById("savingGoalProgress");

if (percentage >= 100) {
    progressBar.style.backgroundColor = "#d64545";
} else if (percentage >= 80) {
    progressBar.style.backgroundColor = "#e67e22";
} else {
    progressBar.style.backgroundColor = "#27845b";
}
    const message = document.getElementById("savingGoalMessage");

    if (goal === 0) {
        message.textContent = "まずは節約目標を設定しましょう";
    } else if (percentage >= 100) {
        message.textContent = "目標金額を超えています！";
    } else {
        message.textContent =
            "目標の約" + Math.round(percentage) + "%を使用しています";
    }
}

// 予算カテゴリーを変更したとき
document.getElementById("budgetCategory").addEventListener("change", updateBudgetDisplay);


// 削除機能
let deleteTargetIndex = null;
let deleteTargetType = "transaction";
let deleteTargetMonth = null;
let deleteTargetCategory = null;
function deleteTransaction(index) {
    deleteTargetIndex = index;

    document.getElementById("deleteModal").style.display = "flex";
}


// 取引履歴・収支を更新する
function updateDisplay() {
    let income = 0;
    let expense = 0;

    const selectedMonth = document.getElementById("month").value;

    const history = document.getElementById("history");
    history.innerHTML = "";

    const monthlyTransactions = transactions.filter(transaction => {
        const transactionMonth = transaction.date
            ? transaction.date.slice(0, 7)
            : currentMonth;

        return transactionMonth === selectedMonth;
    });

    monthlyTransactions.forEach(transaction => {
        if (transaction.type === "income") {
            income += transaction.amount;
        } else {
            expense += transaction.amount;
        }

        const item = document.createElement("li");
        const text = document.createElement("span");

        text.textContent =
            transaction.category + "：" +
            (transaction.type === "income" ? "+" : "-") +
            transaction.amount.toLocaleString() + "円";

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "削除";
        deleteButton.className = "delete-button";

        const index = transactions.indexOf(transaction);

        deleteButton.addEventListener("click", function() {
            deleteTransaction(index);
        });

        item.appendChild(text);
        item.appendChild(deleteButton);

        history.appendChild(item);
    });

    document.getElementById("income").textContent =
        income.toLocaleString() + "円";

    document.getElementById("expense").textContent =
        expense.toLocaleString() + "円";

    document.getElementById("balance").textContent =
        (income - expense).toLocaleString() + "円";

    updateChart(monthlyTransactions);

    // 予算表示も更新
   updateBudgetDisplay();
updateSavingGoal();
updateComparison();
updateTrendChart();
}


// 支出グラフ
function updateChart(monthlyTransactions) {
    const categories = {};

    monthlyTransactions.forEach(transaction => {
        if (transaction.type === "expense") {
            categories[transaction.category] =
                (categories[transaction.category] || 0) +
                transaction.amount;
        }
    });

    const labels = Object.keys(categories);
    const values = Object.values(categories);

    const ctx = document.getElementById("expenseChart");

    if (expenseChart) {
        expenseChart.destroy();
    }

    expenseChart = new Chart(ctx, {
        type: "doughnut",
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: [
    "#8B4513",
    "#D97706",
    "#EAB308",
    "#65A30D",
    "#0D9488",
    "#2563EB",
    "#9333EA"
],
                borderWidth: 2,
                borderColor: "#ffffff"
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: "bottom"
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.label + "：" +
                                context.parsed.toLocaleString() + "円";
                        }
                    }
                }
            }
        }
    });
}


// 削除をキャンセル
document.getElementById("cancelDelete").addEventListener("click", function() {
    document.getElementById("deleteModal").style.display = "none";
    deleteTargetIndex = null;
});


// 削除を確定
document.getElementById("confirmDelete").addEventListener("click", function() {

    if (deleteTargetType === "savingGoal") {

        delete savingGoals[deleteTargetMonth];

        localStorage.setItem("savingGoals", JSON.stringify(savingGoals));

        updateSavingGoal();

        showToast("節約目標を削除しました！");

    } else if (deleteTargetType === "budget") {

        delete budgets[deleteTargetCategory];

        localStorage.setItem("budgets", JSON.stringify(budgets));

        updateBudgetDisplay();

        showToast(deleteTargetCategory + "の予算を削除しました！");

    } else if (deleteTargetIndex !== null) {

        transactions.splice(deleteTargetIndex, 1);

        saveData();
        updateDisplay();
    }

    document.getElementById("deleteModal").style.display = "none";

    deleteTargetIndex = null;
    deleteTargetType = "transaction";
    deleteTargetMonth = null;
    deleteTargetCategory = null;

    document.querySelector("#deleteModal h3").textContent =
        "取引を削除しますか？";

    document.querySelector("#deleteModal p").textContent =
        "削除したデータは元に戻せません。";
});


// 最初の画面表示
updateDisplay();
// 画面右上に通知を表示する
// 画面右上に通知を順番に表示する
function showToast(message) {
    toastQueue.push(message);

    if (!isToastShowing) {
        displayNextToast();
    }
}

function displayNextToast() {
    if (toastQueue.length === 0) {
        isToastShowing = false;
        return;
    }

    isToastShowing = true;

    const toast = document.getElementById("toast");
    const message = toastQueue.shift();

    toast.textContent = "✓ " + message;
    toast.classList.add("show");

    setTimeout(function() {
        toast.classList.remove("show");

        setTimeout(function() {
            displayNextToast();
        }, 300);
    }, 2500);
}
// 月別収支を比較する
function updateComparison() {
    const selectedMonth = document.getElementById("month").value;

    // 今月と先月の年月を取得
    const date = new Date(selectedMonth + "-01");
    const thisMonth = selectedMonth;

    date.setMonth(date.getMonth() - 1);

    const lastMonth =
        date.getFullYear() + "-" +
        String(date.getMonth() + 1).padStart(2, "0");

    // 今月の支出
    const thisExpense = transactions
        .filter(transaction =>
            transaction.type === "expense" &&
            transaction.date &&
            transaction.date.slice(0, 7) === thisMonth
        )
        .reduce((total, transaction) => total + transaction.amount, 0);

    // 先月の支出
    const lastExpense = transactions
        .filter(transaction =>
            transaction.type === "expense" &&
            transaction.date &&
            transaction.date.slice(0, 7) === lastMonth
        )
        .reduce((total, transaction) => total + transaction.amount, 0);

    // 今月の収入
    const thisIncome = transactions
        .filter(transaction =>
            transaction.type === "income" &&
            transaction.date &&
            transaction.date.slice(0, 7) === thisMonth
        )
        .reduce((total, transaction) => total + transaction.amount, 0);

    // 先月の収入
    const lastIncome = transactions
        .filter(transaction =>
            transaction.type === "income" &&
            transaction.date &&
            transaction.date.slice(0, 7) === lastMonth
        )
        .reduce((total, transaction) => total + transaction.amount, 0);

    // 金額を表示
    document.getElementById("thisMonthIncome").textContent =
        thisIncome.toLocaleString() + "円";

    document.getElementById("lastMonthIncome").textContent =
        lastIncome.toLocaleString() + "円";

    document.getElementById("thisMonthExpense").textContent =
        thisExpense.toLocaleString() + "円";

    document.getElementById("lastMonthExpense").textContent =
        lastExpense.toLocaleString() + "円";

    // 収入・支出・収支の差額を計算
    const incomeDifference = thisIncome - lastIncome;
    const expenseDifference = lastExpense - thisExpense;

    const thisBalance = thisIncome - thisExpense;
    const lastBalance = lastIncome - lastExpense;

    const balanceDifference = thisBalance - lastBalance;

    // 収入の比較
    const incomeMessage = document.getElementById("incomeComparisonMessage");

    if (lastIncome === 0 && thisIncome === 0) {
        incomeMessage.textContent = "収入データがありません";
        incomeMessage.style.color = "#777777";
    } else if (lastIncome === 0) {
        incomeMessage.textContent = "先月の収入データがありません";
        incomeMessage.style.color = "#777777";
    } else {
        incomeMessage.textContent =
            incomeDifference >= 0
                ? "収入が先月より" + incomeDifference.toLocaleString() + "円増えています！"
                : "収入が先月より" + Math.abs(incomeDifference).toLocaleString() + "円減っています";

        incomeMessage.style.color =
            incomeDifference >= 0 ? "#27845b" : "#d64545";
    }

    // 支出の比較
    const expenseMessage = document.getElementById("expenseComparisonMessage");

    if (lastExpense === 0 && thisExpense === 0) {
        expenseMessage.textContent = "支出データがありません";
        expenseMessage.style.color = "#777777";
    } else if (lastExpense === 0) {
        expenseMessage.textContent = "先月の支出データがありません";
        expenseMessage.style.color = "#777777";
    } else {
        expenseMessage.textContent =
            expenseDifference >= 0
                ? "支出が先月より" + expenseDifference.toLocaleString() + "円減っています！"
                : "支出が先月より" + Math.abs(expenseDifference).toLocaleString() + "円増えています";

        expenseMessage.style.color =
            expenseDifference >= 0 ? "#27845b" : "#d64545";
    }

    // 収支の比較
    const balanceMessage = document.getElementById("balanceComparisonMessage");

    balanceMessage.textContent =
        balanceDifference >= 0
            ? "収支が先月より" + balanceDifference.toLocaleString() + "円改善しています！"
            : "収支が先月より" + Math.abs(balanceDifference).toLocaleString() + "円悪化しています";

    balanceMessage.style.color =
        balanceDifference >= 0 ? "#27845b" : "#d64545";
}
// 月別収支推移グラフ

function updateTrendChart() {
    const monthlyData = {};

    // 過去6か月分のデータを準備
    const today = new Date();

    for (let i = 5; i >= 0; i--) {
        const date = new Date(today.getFullYear(), today.getMonth() - i, 1);

        const month =
            date.getFullYear() + "-" +
            String(date.getMonth() + 1).padStart(2, "0");

        monthlyData[month] = {
            income: 0,
            expense: 0
        };
    }

    // 取引データを集計
    transactions.forEach(transaction => {
        if (!transaction.date) return;

        const month = transaction.date.slice(0, 7);

        if (!monthlyData[month]) return;

        if (transaction.type === "income") {
            monthlyData[month].income += transaction.amount;
        } else {
            monthlyData[month].expense += transaction.amount;
        }
    });

    const labels = Object.keys(monthlyData);

    const incomes = labels.map(month => monthlyData[month].income);
    const expenses = labels.map(month => monthlyData[month].expense);
    const balances = labels.map(month =>
        monthlyData[month].income - monthlyData[month].expense
    );

    const ctx = document.getElementById("trendChart");

    if (trendChart) {
        trendChart.destroy();
    }

    trendChart = new Chart(ctx, {
        type: "line",
        data: {
            labels: labels,
            datasets: [
                {
                    label: "収入",
                    data: incomes,
                    borderColor: "#27845b",
                    tension: 0.3
                },
                {
                    label: "支出",
                    data: expenses,
                    borderColor: "#e67e22",
                    tension: 0.3
                },
                {
                    label: "収支",
                    data: balances,
                    borderColor: "#3498db",
                    tension: 0.3
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}
// データをバックアップする
function exportData() {
    const backup = {
        transactions: transactions,
        budgets: budgets,
        savingGoals: savingGoals
    };

    const data = JSON.stringify(backup, null, 2);

    const blob = new Blob([data], {
        type: "application/json"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "campus-money-backup.json";

    link.click();

    URL.revokeObjectURL(url);

    showToast("バックアップを保存しました！");
}


// バックアップデータを復元する
function importData() {
    const fileInput = document.getElementById("importFile");
    const file = fileInput.files[0];

    if (!file) {
        showToast("バックアップファイルを選択してください");
        return;
    }

    restoreFile = file;

    document.getElementById("restoreModal").style.display = "flex";
}
// 復元確認画面のキャンセルボタン
document.getElementById("cancelRestore").addEventListener("click", function() {
    document.getElementById("restoreModal").style.display = "none";
    restoreFile = null;
});

// 復元確認画面の復元ボタン
document.getElementById("confirmRestore").addEventListener("click", function() {
    if (!restoreFile) {
        showToast("バックアップファイルを選択してください");
        document.getElementById("restoreModal").style.display = "none";
        return;
    }

    const fileInput = document.getElementById("importFile");
    const reader = new FileReader();

    reader.onload = function(event) {
        try {
            const backup = JSON.parse(event.target.result);

            if (
                !backup ||
                !Array.isArray(backup.transactions) ||
                typeof backup.budgets !== "object" ||
                backup.budgets === null ||
                Array.isArray(backup.budgets) ||
                typeof backup.savingGoals !== "object" ||
                backup.savingGoals === null ||
                Array.isArray(backup.savingGoals)
            ) {
                throw new Error("不正なバックアップデータです");
            }

            transactions = backup.transactions;
            budgets = backup.budgets;
            savingGoals = backup.savingGoals;

            localStorage.setItem("transactions", JSON.stringify(transactions));
            localStorage.setItem("budgets", JSON.stringify(budgets));
            localStorage.setItem("savingGoals", JSON.stringify(savingGoals));

            updateDisplay();

            showToast("データを復元しました！");
            fileInput.value = "";

        } catch (error) {
            showToast("バックアップファイルを読み込めませんでした");
        }

        document.getElementById("restoreModal").style.display = "none";
        restoreFile = null;
    };

    reader.readAsText(restoreFile);
});