// Plate: 2–8 alphanumeric chars (covers all US state formats)
const PLATE_REGEX = /^[A-Z0-9]{2,8}$/;

// All 50 US state abbreviations
const VALID_STATES = new Set([
  'AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA',
  'HI','ID','IL','IN','IA','KS','KY','LA','ME','MD',
  'MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ',
  'NM','NY','NC','ND','OH','OK','OR','PA','RI','SC',
  'SD','TN','TX','UT','VT','VA','WA','WV','WI','WY','DC',
]);

export function validatePlate(req, res, next) {
  const plate = req.params.plate?.toUpperCase().replace(/\s|-/g, '');
  const state = req.params.state?.toUpperCase();

  if (!PLATE_REGEX.test(plate)) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Invalid plate format. Must be 2–8 alphanumeric characters.',
    });
  }

  if (!VALID_STATES.has(state)) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Invalid state. Must be a valid 2-letter US state abbreviation.',
    });
  }

  req.plate = plate;
  req.state = state;
  next();
}
