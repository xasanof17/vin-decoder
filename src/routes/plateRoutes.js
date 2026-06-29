import { Router } from 'express';
import { validatePlate } from '../middlewares/plateValidation.js';
import { getVinByPlate } from '../controllers/plateController.js';

const router = Router();

router.get('/:state/:plate', validatePlate, getVinByPlate);

export default router;
