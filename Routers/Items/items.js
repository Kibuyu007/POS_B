import express from "express";
import {
  addNewItem,
  adjustStock,
  editItem,
  getAllItems,
  getAllItemsRaw,
  getCountsByCategory,
  getItemsPublic,
  searchItem,
  searchItemsInPos,
} from "../../Controlers/Items/items.js";
import { verifyUser, checkPermission } from "../../Middleware/verifyToken.js";
import { getStockLedger } from "../../Controlers/Items/ledger.js";
import { PERMISSIONS } from "../../Constants/permissions.js";

const router = express.Router();

// ─────────────────────────────────────────────────────────────
// WRITE ROUTES
// Require specific item-management permissions
// ─────────────────────────────────────────────────────────────

router.post(
  "/addItem",
  verifyUser,
  checkPermission(PERMISSIONS.ADD_ITEMS),
  addNewItem
);

router.put(
  "/editItem/:id",
  verifyUser,
  checkPermission(PERMISSIONS.EDIT_ITEMS),
  editItem
);

router.post(
  "/adjust-stock/:id",
  verifyUser,
  checkPermission(PERMISSIONS.EDIT_ITEMS),
  adjustStock
);

// ─────────────────────────────────────────────────────────────
// READ ROUTES
// ─────────────────────────────────────────────────────────────

router.get("/getAllItems",getAllItems);
router.get("/search", searchItem);
router.get("/searchInPos", searchItemsInPos);
router.get("/allItemsRaw", getAllItemsRaw);
router.get("/itemsWithCategories", getCountsByCategory);

// ─────────────────────────────────────────────────────────────
// STOCK LEDGER — reports-level data (cost, movement history)
// ─────────────────────────────────────────────────────────────

router.get(
  "/stock-ledger/:itemId",
  verifyUser,
  checkPermission(PERMISSIONS.SEE_REPORTS),
  getStockLedger
);

// ─────────────────────────────────────────────────────────────
// PUBLIC — no auth by design (customer-facing catalog)
// ─────────────────────────────────────────────────────────────

router.get("/public/items", getItemsPublic);

export default router;