import express from "express";
import {
  createDebt,
  getDebts,
  getDebtById,
  addPayment,
  updateDebtStatus,
} from "../../Controlers/Debts/debts.js";
import { verifyUser, checkPermission } from "../../Middleware/verifyToken.js";
import { PERMISSIONS } from "../../Constants/permissions.js";

const router = express.Router();

// ─────────────────────────────────────────────────────────────
// WRITE ROUTES — permission-gated
// ─────────────────────────────────────────────────────────────

router.post(
  "/addDebt",
  verifyUser,
  checkPermission(PERMISSIONS.MAKE_TRANSACTION),
  createDebt,
);

// Pay a debt → PAY_DEBT permission
router.post(
  "/payDebt/:id",
  verifyUser,
  checkPermission(PERMISSIONS.PAY_DEBT),
  addPayment,
);

// Change Asset/Liability status → CHANGE_DEBT_STATUS permission
router.put(
  "/updateDebt/:id",
  verifyUser,
  checkPermission(PERMISSIONS.CHANGE_DEBT_STATUS),
  updateDebtStatus,
);


// ─────────────────────────────────────────────────────────────
// READ ROUTES — any logged-in user
// ─────────────────────────────────────────────────────────────

router.get("/allDebts", getDebts);
router.get("/oneDebt/:id", getDebtById);

export default router;
