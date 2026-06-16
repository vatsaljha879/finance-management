export function toNumber(value) {
  if (value === undefined || value === null) return 0;
  if (typeof value === "number") return value;
  if (typeof value?.toNumber === "function") return value.toNumber();
  return Number(value) || 0;
}

export function getCurrentMonthTransactions(transactions = []) {
  const now = new Date();
  return transactions.filter((transaction) => {
    const transactionDate = new Date(transaction.date);
    return (
      transactionDate.getMonth() === now.getMonth() &&
      transactionDate.getFullYear() === now.getFullYear()
    );
  });
}

export function getTotalExpenses(transactions = []) {
  return transactions
    .filter((transaction) => String(transaction.type).toUpperCase() === "EXPENSE")
    .reduce((sum, transaction) => sum + toNumber(transaction.amount), 0);
}

export function getTotalIncome(transactions = []) {
  return transactions
    .filter((transaction) => String(transaction.type).toUpperCase() === "INCOME")
    .reduce((sum, transaction) => sum + toNumber(transaction.amount), 0);
}

export function getCurrentBalance(accounts = []) {
  return accounts.reduce((sum, account) => sum + toNumber(account.balance), 0);
}

export function calculateMonthlySavings(transactions = []) {
  const monthlyTransactions = getCurrentMonthTransactions(transactions);
  return getTotalIncome(monthlyTransactions) - getTotalExpenses(monthlyTransactions);
}

export function getHighestSpendingCategory(transactions = []) {
  const monthlyExpenses = getCurrentMonthTransactions(transactions).filter(
    (transaction) => String(transaction.type).toUpperCase() === "EXPENSE"
  );

  const categoryTotals = monthlyExpenses.reduce((acc, transaction) => {
    const category = transaction.category?.toString().toLowerCase() || "other";
    acc[category] = (acc[category] || 0) + toNumber(transaction.amount);
    return acc;
  }, {});

  const topCategoryEntry = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0];

  if (!topCategoryEntry) return null;

  return { category: topCategoryEntry[0], amount: topCategoryEntry[1] };
}

export function getCategorySpend(transactions = [], categories = []) {
  const monthlyExpenses = getCurrentMonthTransactions(transactions).filter(
    (transaction) => String(transaction.type).toUpperCase() === "EXPENSE"
  );

  const normalizedCategories = categories.map((category) => category.toString().toLowerCase());

  const totals = normalizedCategories.reduce((acc, category) => {
    acc[category] = 0;
    return acc;
  }, {});

  monthlyExpenses.forEach((transaction) => {
    const category = transaction.category?.toString().toLowerCase() || "other";
    if (normalizedCategories.includes(category)) {
      totals[category] += toNumber(transaction.amount);
    }
  });

  return totals;
}

export function buildIncomeExpenseSummary(transactions = []) {
  const monthlyTransactions = getCurrentMonthTransactions(transactions);
  const income = getTotalIncome(monthlyTransactions);
  const expenses = getTotalExpenses(monthlyTransactions);
  return {
    income,
    expenses,
    savings: income - expenses,
    difference: income - expenses,
  };
}

export function formatMoney(amount) {
  const value = Math.round(toNumber(amount));
  return `Rs. ${value.toLocaleString("en-IN")}`;
}

export function buildChatbotSupportedQuestions() {
  return [
    "How much did I spend this month?",
    "What is my total income this month?",
    "How much did I save this month?",
    "What is my largest expense category?",
    "How much did I spend on Food, Travel, Shopping, and Bills?",
    "Show my income vs expenses summary.",
    "How many transactions do I have this month?",
  ];
}
