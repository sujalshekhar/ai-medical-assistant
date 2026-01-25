import { Router } from "express";
import { getDashboardDataController } from "../../controllers/dashboard.controller";
import { validateUser } from "../../middlewares/auth.middleware";

const router = Router();

router.get("/", [validateUser], getDashboardDataController);

export default router;

