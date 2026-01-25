import { Router } from "express";
import { getHealthStatusController } from "../../controllers/health.controller";

const router = Router();

router.get("/", getHealthStatusController);

export default router;
