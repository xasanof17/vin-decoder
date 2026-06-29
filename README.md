# VIN Decoder API

A lightweight Node.js/Express REST API that wraps the [NHTSA vPIC API](https://vpic.nhtsa.dot.gov/api/) to decode Vehicle Identification Numbers (VINs). Features strict early validation, a 3-second upstream timeout, and clean JSON responses.

**🚀 Live API:** `https://vin-decoder-cam2.onrender.com`

---

## Architecture

```
src/
├── server.js             # Entry point — loads env, starts HTTP server
├── app.js                # Express app — middleware, routes, error handlers
├── routes/
│   ├── vinRoutes.js      # GET /:vin and GET /:vin/full
│   └── plateRoutes.js    # GET /:state/:plate
├── middlewares/
│   ├── validation.js     # Regex VIN validation, normalizes to uppercase
│   └── plateValidation.js# State + plate format validation
├── controllers/
│   ├── vinController.js  # Maps NHTSA response to clean or full output
│   └── plateController.js# Plate → VIN → decoded response
└── services/
    ├── vpicService.js    # Axios client (3s timeout) for NHTSA vPIC API
    └── plateService.js   # Axios client for platetovin.com API
```

---

## Local Setup

```bash
git clone https://github.com/xasanof17/vin-decoder.git
cd vin-decoder
npm install
cp .env.example .env
npm run dev       # dev mode with auto-reload
# npm start       # production
```

Server starts at `http://localhost:3000`.

---

## API Reference

### Base URLs

| Environment | URL |
|-------------|-----|
| Production  | `https://vin-decoder-cam2.onrender.com` |
| Local       | `http://localhost:3000` |

---

### `GET /api/decode/:vin`

Returns the most useful decoded fields for a VIN in a clean key/value object.

**Path Parameter**

| Name | Required | Description |
|------|----------|-------------|
| `vin` | Yes | 17-character alphanumeric VIN. Letters `I`, `O`, `Q` are invalid per VIN standard. |

**Success `200`**

```json
{
  "vin": "1HGBH41JXMN109186",
  "decoded": {
    "make": "HONDA",
    "model": "Civic",
    "modelYear": "1991",
    "bodyClass": "Sedan/Saloon",
    "engineCylinders": "4",
    "fuelTypePrimary": "Gasoline",
    "driveType": "Front-Wheel Drive(FWD)"
  }
}
```

Fields missing, empty, `"None"`, or `"Not Applicable"` in the NHTSA response are omitted.

---

### `GET /api/decode/:vin/full`

Returns the raw, unfiltered `Results` array from NHTSA — all 136+ fields.

**Success `200`**

```json
{
  "vin": "1HGBH41JXMN109186",
  "results": [
    { "Variable": "Make", "Value": "HONDA", "ValueId": "474", "VariableId": 26 },
    { "Variable": "Model", "Value": "Civic", "ValueId": "1959", "VariableId": 28 },
    ...
  ]
}
```

---

### `GET /api/plate/:state/:plate`

Looks up a VIN from a US license plate + state, then returns decoded vehicle data.

Requires a `PLATE_TO_VIN_API_KEY` from [platetovin.com](https://platetovin.com).

**Path Parameters**

| Name | Required | Description |
|------|----------|-------------|
| `state` | Yes | 2-letter US state abbreviation (e.g. `CA`, `TX`) |
| `plate` | Yes | License plate number (2–8 alphanumeric characters) |

**Success `200`**

```json
{
  "plate": "8DME46",
  "state": "CA",
  "vin": "1G1YY26U075100001",
  "decoded": {
    "make": "CHEVROLET",
    "model": "Corvette",
    "modelYear": "2007",
    "bodyClass": "Coupe",
    "fuelTypePrimary": "Gasoline",
    "driveType": "Rear-Wheel Drive(RWD)"
  }
}
```

---

### Error Responses

All errors follow this shape:

```json
{
  "error": "Bad Request",
  "message": "Invalid VIN format. Must be a 17-character alphanumeric string excluding letters I, O, and Q."
}
```

| Status | Error | Cause |
|--------|-------|-------|
| `400` | Bad Request | VIN is not 17 chars or contains `I`, `O`, or `Q` |
| `400` | Bad Request | Invalid state abbreviation or plate format |
| `404` | Not Found | Route does not exist |
| `404` | Not Found | No vehicle found for the given plate + state |
| `500` | Internal Server Error | Unexpected server-side failure |
| `500` | Internal Server Error | Invalid or missing `PLATE_TO_VIN_API_KEY` |
| `502` | Bad Gateway | NHTSA returned unexpected data |
| `503` | Service Unavailable | Could not reach upstream API (network error) |
| `504` | Gateway Timeout | Upstream API did not respond within timeout |

---

## Usage Guide

### curl

```bash
# Standard decode
curl https://vin-decoder-cam2.onrender.com/api/decode/1HGBH41JXMN109186

# Full decode (all raw fields)
curl https://vin-decoder-cam2.onrender.com/api/decode/1HGBH41JXMN109186/full

# Plate lookup (requires PLATE_TO_VIN_API_KEY)
curl https://vin-decoder-cam2.onrender.com/api/plate/CA/8DME46

# Pretty-print with jq
curl -s https://vin-decoder-cam2.onrender.com/api/decode/1HGBH41JXMN109186 | jq .

# Invalid VIN → 400
curl https://vin-decoder-cam2.onrender.com/api/decode/1HGBH41JX

# VIN with forbidden letter O → 400
curl https://vin-decoder-cam2.onrender.com/api/decode/1HGBH41JXMN10918O
```

---

### HTTPie

```bash
# Install
pip install httpie

# Standard decode
http GET https://vin-decoder-cam2.onrender.com/api/decode/1HGBH41JXMN109186

# Full decode
http GET https://vin-decoder-cam2.onrender.com/api/decode/1HGBH41JXMN109186/full

# Invalid VIN
http GET https://vin-decoder-cam2.onrender.com/api/decode/BADVIN

# Local
http GET :3000/api/decode/1HGBH41JXMN109186
```

---

### JavaScript (fetch)

```js
const res = await fetch('https://vin-decoder-cam2.onrender.com/api/decode/1HGBH41JXMN109186');
const data = await res.json();
console.log(data.decoded.make); // "HONDA"
```

---

### Python (requests)

```python
import requests

r = requests.get('https://vin-decoder-cam2.onrender.com/api/decode/1HGBH41JXMN109186')
data = r.json()
print(data['decoded'])  # {'make': 'HONDA', 'model': 'Civic', ...}
```

---

### REST Client (VS Code / `.http` files)

```http
### Standard decode
GET https://vin-decoder-cam2.onrender.com/api/decode/1HGBH41JXMN109186

### Full decode
GET https://vin-decoder-cam2.onrender.com/api/decode/1HGBH41JXMN109186/full

### Invalid VIN
GET https://vin-decoder-cam2.onrender.com/api/decode/TOOSHORT
```

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | Port the server listens on |
| `VPIC_BASE_URL` | `https://vpic.nhtsa.dot.gov/api` | NHTSA vPIC API base URL |
| `PLATE_TO_VIN_API_KEY` | — | API key from [platetovin.com](https://platetovin.com). Required for `GET /api/plate/:state/:plate`. |

---

## Notes

- The NHTSA vPIC API is a **free, public API** — no key required.
- Render free tier **spins down after 15 min of inactivity**. The first request after sleep takes ~20–30s to wake. Subsequent requests are instant.
- VINs are normalized to **uppercase** automatically before validation and decoding.
