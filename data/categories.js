export const defaultCategories = [
    // Income Categories
    {
      id: "salary",
      name: "Salary",
      type: "INCOME",
      color: "white", // white
      icon: "Wallet",
    },
    {
      id: "freelance",
      name: "Freelance",
      type: "INCOME",
      color: "white", // 
      icon: "Laptop",
    },
    {
      id: "investments",
      name: "Investments",
      type: "INCOME",
      color: "white", // white
      icon: "TrendingUp",
    },
    {
      id: "business",
      name: "Business",
      type: "INCOME",
      color: "white", // white
      icon: "Building",
    },
    {
      id: "rental",
      name: "Rental",
      type: "INCOME",
      color: "white", // white
      icon: "Home",
    },
    {
      id: "other-income",
      name: "Other Income",
      type: "INCOME",
      color: "white", // white
      icon: "Plus",
    },
  
    // Expense Categories
    {
      id: "housing",
      name: "Housing",
      type: "EXPENSE",
      color: "white", // white
      icon: "Home",
      subcategories: ["Rent", "Mortgage", "Property Tax", "Maintenance"],
    },
    {
      id: "transportation",
      name: "Transportation",
      type: "EXPENSE",
      color: "white", // white
      icon: "Car",
      subcategories: ["Fuel", "Public Transport", "Maintenance", "Parking"],
    },
    {
      id: "groceries",
      name: "Groceries",
      type: "EXPENSE",
      color: "white", // white
      icon: "Shopping",
    },
    {
      id: "utilities",
      name: "Utilities",
      type: "EXPENSE",
      color: "white", // white
      icon: "Zap",
      subcategories: ["Electricity", "Water", "Gas", "Internet", "Phone"],
    },
    {
      id: "entertainment",
      name: "Entertainment",
      type: "EXPENSE",
      color: "white", // white
      icon: "Film",
      subcategories: ["Movies", "Games", "Streaming Services"],
    },
    {
      id: "food",
      name: "Food",
      type: "EXPENSE",
      color: "white", // white
      icon: "UtensilsCrossed",
    },
    {
      id: "shopping",
      name: "Shopping",
      type: "EXPENSE",
      color: "white", // white
      icon: "ShoppingBag",
      subcategories: ["Clothing", "Electronics", "Home Goods"],
    },
    {
      id: "healthcare",
      name: "Healthcare",
      type: "EXPENSE",
      color: "white", // white
      icon: "HeartPulse",
      subcategories: ["Medical", "Dental", "Pharmacy", "Insurance"],
    },
    {
      id: "education",
      name: "Education",
      type: "EXPENSE",
      color: "white", // white
      icon: "GraduationCap",
      subcategories: ["Tuition", "Books", "Courses"],
    },
    {
      id: "personal",
      name: "Personal Care",
      type: "EXPENSE",
      color: "white", // white
      icon: "Smile",
      subcategories: ["Haircut", "Gym", "Beauty"],
    },
    {
      id: "travel",
      name: "Travel",
      type: "EXPENSE",
      color: "white", // white
      icon: "Plane",
    },
    {
      id: "insurance",
      name: "Insurance",
      type: "EXPENSE",
      color: "white", // white
      icon: "Shield",
      subcategories: ["Life", "Home", "Vehicle"],
    },
    {
      id: "gifts",
      name: "Gifts & Donations",
      type: "EXPENSE",
      color: "white", // white
      icon: "Gift",
    },
    {
      id: "bills",
      name: "Bills & Fees",
      type: "EXPENSE",
      color: "white", // white
      icon: "Receipt",
      subcategories: ["Bank Fees", "Late Fees", "Service Charges"],
    },
    {
      id: "other-expense",
      name: "Other Expenses",
      type: "EXPENSE",
      color: "white", // white
      icon: "MoreHorizontal",
    },
  ];
  
  export const categoryColors = defaultCategories.reduce((acc, category) => {
    acc[category.id] = category.color;
    return acc;
  }, {});