const VIN_REGEX = /^[A-HJ-NPR-Z0-9]{17}$/;

export function validateVin(req, res, next) {
  const vin = req.params.vin?.toUpperCase();

  if (!VIN_REGEX.test(vin)) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Invalid VIN format. Must be a 17-character alphanumeric string excluding letters I, O, and Q.',
    });
  }

  req.vin = vin;
  next();
}
