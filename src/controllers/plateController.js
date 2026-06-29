import * as plateService from '../services/plateService.js';
import * as vpicService from '../services/vpicService.js';

const EMPTY_VALUES = new Set([null, '', 'None', 'Not Applicable', 'N/A']);
const CORE_FIELDS = ['Make', 'Model', 'Model Year', 'Body Class', 'Engine Number of Cylinders', 'Fuel Type - Primary', 'Drive Type'];
const FIELD_MAP = {
  'Make': 'make', 'Model': 'model', 'Model Year': 'modelYear',
  'Body Class': 'bodyClass', 'Engine Number of Cylinders': 'engineCylinders',
  'Fuel Type - Primary': 'fuelTypePrimary', 'Drive Type': 'driveType',
};

export async function getVinByPlate(req, res, next) {
  try {
    const vin = await plateService.lookupPlate(req.plate, req.state);
    const results = await vpicService.decodeVin(vin);
    const decoded = {};

    for (const { Variable, Value } of results) {
      if (CORE_FIELDS.includes(Variable) && !EMPTY_VALUES.has(Value)) {
        decoded[FIELD_MAP[Variable]] = Value;
      }
    }

    res.json({ plate: req.plate, state: req.state, vin, decoded });
  } catch (err) {
    next(err);
  }
}
