import { Router, type IRouter } from "express";
import healthRouter from "./health";
import roomsRouter from "./rooms";
import catalogueRouter from "./catalogue";

const router: IRouter = Router();

router.use(healthRouter);
router.use(roomsRouter);
router.use(catalogueRouter);

export default router;
