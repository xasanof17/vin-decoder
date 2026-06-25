# VIN Decoder API

A lightweight Node.js/Express REST API that wraps the [NHTSA vPIC API](https://vpic.nhtsa.dot.gov/api/) to decode Vehicle Identification Numbers (VINs). Features strict early validation, a 3-second upstream timeout, and clean JSON responses.

---

## Architecture

```
src/
├── server.js           # Entry point — loads env, starts HTTP server
├── app.js              # Express app — middleware, routes, error handlers
├── routes/
│   └── vinRoutes.js    # GET /:vin and GET /:vin/full
├── middlewares/
│   └── validation.js   # Regex VIN validation, normalizes to uppercase
├── controllers/
│   └── vinController.js # Maps NHTSA response to clean or full output
└── services/
    └── vpicService.js  # Axios client (3s timeout) for NHTSA vPIC API
```

---

## Installation

```bash
git clone <repo-url>
cd vin-decoder
npm install
cp .env.example .env
```

---

## Running

```bash
# Development (auto-reload)
npm run dev

# Production
npm start
```

The server starts on `http://localhost:3000` by default (configurable via `PORT` in `.env`).

---

## API Reference

### Base URL
```
http://localhost:3000/api/decode
```

---

### `GET /api/decode/:vin`

Decodes a VIN and returns a clean object with the most useful fields.

**Parameters**

| Name | In   | Required | Description                  |
|------|------|----------|------------------------------|
| vin  | path | Yes      | 17-character alphanumeric VIN |

**Success Response `200`**

```json
{
  "vin": "1HGBH41JXMN109186",
  "decoded": {
    "make": "HONDA",
    "model": "Civic",
    "modelYear": "1991",
    "bodyClass": "Sedan/Saloon",
    "fuelTypePrimary": "Gasoline",
    "driveType": "Front-Wheel Drive(FWD)"
  }
}
```

Fields absent from the NHTSA response or returned as empty/null/"None"/"Not Applicable" are omitted.

---

### `GET /api/decode/:vin/full`

Returns the raw, unfiltered `Results` array from NHTSA.

**Success Response `200`**

```json
{
  "vin": "1HGBH41JXMN109186",
  "results": [
    { "Value": "HONDA", "ValueId": "474", "Variable": "Make", "VariableId": 26 },
    ...
  ]
}
```

---

### Error Responses

| Status | Error                  | Cause                                          |
|--------|------------------------|------------------------------------------------|
| 400    | Bad Request            | VIN fails regex — not 17 chars or contains I/O/Q |
| 404    | Not Found              | Route does not exist                           |
| 502    | Bad Gateway            | NHTSA returned unexpected data                 |
| 503    | Service Unavailable    | Could not reach NHTSA (network error)          |
| 504    | Gateway Timeout        | NHTSA did not respond within 3 seconds         |
| 500    | Internal Server Error  | Unexpected server-side failure                 |

**Error body format**

```json
{
  "error": "Bad Request",
  "message": "Invalid VIN format. Must be a 17-character alphanumeric string excluding letters I, O, and Q."
}
```

---

## Testing with curl

**Valid VIN — standard decode**
```bash
curl http://localhost:3000/api/decode/1HGBH41JXMN109186
```

**Valid VIN — full decode**
```bash
curl http://localhost:3000/api/decode/1HGBH41JXMN109186/full
```

**Too short (400)**
```bash
curl http://localhost:3000/api/decode/1HGBH41JX
```

**Contains invalid letter O (400)**
```bash
curl http://localhost:3000/api/decode/1HGBH41JXMN10918O
```

---

## Environment Variables

| Variable       | Default                            | Description                  |
|----------------|------------------------------------|------------------------------|
| PORT           | `3000`                             | Port the server listens on   |
| VPIC_BASE_URL  | `https://vpic.nhtsa.dot.gov/api`   | NHTSA vPIC API base URL      |
