import { Router } from "express";
import { updateReportDetailController } from "../../controllers/reportdetail.controller";
import { validateUser } from "../../middlewares/auth.middleware";

const router = Router();

router.put("/:id", [validateUser], updateReportDetailController);

export default router;