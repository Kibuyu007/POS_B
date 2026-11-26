// ALL AVAILABLE PERMISSIONS

export const PERMISSIONS = {
  // Inventory
  ADD_ITEMS: "canAddItems",
  EDIT_ITEMS: "canEditItems",
  ADD_CATEGORY: "canAddCategory",
  EDIT_CATEGORY: "canEditCategory",
  ADJUST_STOCK: "canAdjustStock",

  // Transactions
  MAKE_TRANSACTION: "canMakeTransaction",
  PAY_BILL_TRANSACTIONS: "canPayBillTransactions",

  // GRN
  APPROVE_NEW_GRN: "canApproveNewGrn",
  PAY_BILLED_GRN: "canPayBilledGrn",

  // Debts
  CHANGE_DEBT_STATUS: "canChangeDebtStatus",
  PAY_DEBT: "canPayDebt",

  // Expenses
  EDIT_EXPENSES: "canEditExpenses",

  // Access / Management
  ACCESS_SETTINGS: "canAccessSettings",
  ACCESS_USER_MANAGEMENT: "canAccessUserManagement",
  ACCESS_CUSTOMER_MANAGEMENT: "canAccessCustomerManagement",
  ACCESS_SUPPLIER_MANAGEMENT: "canAccessSupplierManagement",

  // Reports
  SEE_LEDGER_REPORTS: "canSeeLedgerReports",
  ACCESS_MADENI_REPORT: "canAccessMadeniReport",
};

// Easy list of all permission values
export const ALL_PERMISSIONS = Object.values(PERMISSIONS);

// ======================
// ROLE DEFINITIONS
// ======================
export const ROLES = {
  Admin: {
    name: "Admin",
    permissions: ALL_PERMISSIONS, // Full access
  },

  Manager: {
    name: "Manager",
    permissions: [
      PERMISSIONS.ADD_ITEMS,
      PERMISSIONS.EDIT_ITEMS,
      PERMISSIONS.ADD_CATEGORY,
      PERMISSIONS.EDIT_CATEGORY,
      PERMISSIONS.MAKE_TRANSACTION,
      PERMISSIONS.PAY_BILL_TRANSACTIONS,
      PERMISSIONS.APPROVE_NEW_GRN,
      PERMISSIONS.PAY_BILLED_GRN,
      PERMISSIONS.CHANGE_DEBT_STATUS,
      PERMISSIONS.PAY_DEBT,
      PERMISSIONS.EDIT_EXPENSES,
      PERMISSIONS.ACCESS_CUSTOMER_MANAGEMENT,
      PERMISSIONS.ACCESS_SUPPLIER_MANAGEMENT,
      PERMISSIONS.SEE_LEDGER_REPORTS,
      PERMISSIONS.ACCESS_MADENI_REPORT,
      PERMISSIONS.ADJUST_STOCK,
    ],
  },

  Cashier: {
    name: "Cashier",
    permissions: [
      PERMISSIONS.MAKE_TRANSACTION,
      PERMISSIONS.PAY_BILL_TRANSACTIONS,
      PERMISSIONS.PAY_DEBT,
    ],
  },

  Accountant: {
    name: "Accountant",
    permissions: [
      PERMISSIONS.PAY_BILL_TRANSACTIONS,
      PERMISSIONS.PAY_BILLED_GRN,
      PERMISSIONS.CHANGE_DEBT_STATUS,
      PERMISSIONS.PAY_DEBT,
      PERMISSIONS.EDIT_EXPENSES,
      PERMISSIONS.SEE_LEDGER_REPORTS,
      PERMISSIONS.ACCESS_MADENI_REPORT,
    ],
  },
};
