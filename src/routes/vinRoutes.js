import { Router } from 'express';
import { validateVin } from '../middlewares/validation.js';
import { getDecodedVin, getFullDecodedVin } from '../controllers/vinController.js';

const router = Router();

router.get('/:vin/full', validateVin, getFullDecodedVin);
router.get('/:vin', validateVin, getDecodedVin);

export default router;
