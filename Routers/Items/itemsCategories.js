import express from "express";
import { addNewItemCategories, editItemCategories, getAllItemCategories } from "../../Controlers/Items/itemsCategories.js";
import { verifyUser, checkPermission } from "../../Middleware/verifyToken.js";
import { PERMISSIONS } from "../../Constants/permissions.js";


const router = express.Router();

router.post("/addItemCategories",verifyUser, checkPermission(PERMISSIONS.ADD_CATEGORY), addNewItemCategories);
router.get("/getItemCategories", getAllItemCategories);
router.put("/editItemCategories/:id", verifyUser, checkPermission(PERMISSIONS.EDIT_CATEGORY), editItemCategories);

export default router;
