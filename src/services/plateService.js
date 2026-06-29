import axios from 'axios';

const client = axios.create({
  baseURL: 'https://platetovin.com',
  timeout: 5000,
});

export async function lookupPlate(plate, state) {
  let res;
  try {
    res = await client.post('/api/convert', { plate, state }, {
      headers: { Authorization: `Bearer ${process.env.PLATE_TO_VIN_API_KEY}` },
    });
  } catch (err) {
    if (err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT') throw err;
    if (err.code === 'ENOTFOUND' || err.code === 'ECONNREFUSED') throw err;

    const status = err.response?.status;
    if (status === 401 || status === 403) {
      const e = new Error('Invalid or missing PLATE_TO_VIN_API_KEY');
      e.status = 500;
      throw e;
    }
    if (status === 404) {
      const e = new Error(`No vehicle found for plate ${plate} in ${state}`);
      e.status = 404;
      throw e;
    }
    throw err;
  }

  const vin = res.data?.vin;
  if (!vin) {
    const e = new Error(`No vehicle found for plate ${plate} in ${state}`);
    e.status = 404;
    throw e;
  }

  return vin;
}
