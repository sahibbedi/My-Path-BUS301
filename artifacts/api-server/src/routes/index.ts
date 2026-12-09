import { Router, type IRouter } from "express";
import healthRouter from "./health";
import myPathRouter from "./myPath";

const router: IRouter = Router();

router.use(healthRouter);
router.use(myPathRouter);

export default router;
