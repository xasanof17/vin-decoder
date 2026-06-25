import axios from 'axios';

const client = axios.create({
  baseURL: process.env.VPIC_BASE_URL,
  timeout: 3000,
});

export async function decodeVin(vin) {
  const { status, data } = await client.get(`/vehicles/decodevin/${vin}?format=json`);

  if (status !== 200 || !data.Message?.includes('Results returned successfully')) {
    const err = new Error('Upstream API returned an unexpected response');
    err.status = 502;
    throw err;
  }

  return data.Results;
}
