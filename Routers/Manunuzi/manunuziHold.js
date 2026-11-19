import express from "express";
import {
  addPo,
  getPo,
  updatePo,
} from "../../Controlers/Manunuzi/manunuziHold.js";
import { verifyUser,checkPermission  } from "../../Middleware/verifyToken.js";
import { PERMISSIONS } from "../../Constants/permissions.js";
import {
  createExpense,
  getExpenses,
  updateExpense,
} from "../../Controlers/Manunuzi/matumizi.js";

const router = express.Router();

//PO
router.post("/addPo", verifyUser, addPo);
router.put("/updatePo/:id", updatePo);
router.get("/getPo", getPo);

//MATUMIZI
router.post("/matumizi", verifyUser, createExpense);
router.get("/matumiziYote", getExpenses);
router.put("/updateMatumizi/:id", verifyUser, checkPermission(PERMISSIONS.EDIT_EXPENSES), updateExpense);

export default router;
