import express from "express";
import { addNewGrn, billedItemsNonPo, billNonPoReport, completedNonPo, makePartialPayment, updateNonBill } from "../../Controlers/Manunuzi/newGrn.js";
import { addPoGrn, allGrnsPo, biilledItems, billedReport, billOtherDetails, getGrnPo, outstandingGrn, updateBill, updateOutstand } from "../../Controlers/Manunuzi/poGrn.js";
import { verifyUser,checkPermission  } from "../../Middleware/verifyToken.js";
import { PERMISSIONS } from "../../Constants/permissions.js";

const router = express.Router();



router.post("/poGrn",verifyUser, addPoGrn);
router.get("/unpaidPo", biilledItems);
router.get("/outstand",verifyUser, outstandingGrn);
router.get("/grnPo/:id", getGrnPo);
router.get("/allGrnPo", allGrnsPo);
router.get("/billDetails/:id", billOtherDetails);
router.put("/updateOutstanding",updateOutstand);
router.get("/billPo",billedReport)
router.put("/updateBill",verifyUser, updateBill)

router.post("/newGrn",verifyUser, addNewGrn);
router.get("/unpaidNonPo", billedItemsNonPo);
router.get("/nonPo",completedNonPo);
router.put("/updateNonPoBill",verifyUser, updateNonBill);
router.get("/nonPoBillReport",billNonPoReport);
router.post("/payNonPoBills",verifyUser , checkPermission(PERMISSIONS.PAY_BILLED_GRN), makePartialPayment);




export default router;