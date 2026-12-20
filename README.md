# Assignment 1 — Products API

- Full name: YOUR FULL NAME
- Group: YOUR GROUP
- Last digit of Student ID: 4
- Variant: 4 (Products)
- Resource: `/api/products`

## Run locally

Requires Node.js 22 or newer and npm. Run these commands from the project folder:

```powershell
npm install
npm start
```

Use `npm run dev` to restart the server automatically when the code changes. The server listens on port 3000 by default. Set the `PORT` environment variable to use a different port.

## Endpoints

| Method | Path | Purpose | PowerShell example |
| --- | --- | --- | --- |
| GET | `/` | Show project information | `curl.exe "$base/"` |
| GET | `/api/products` | List products and optionally filter by category | `curl.exe "$base/api/products?category=electronics"` |
| GET | `/api/products/:id` | Get a product | `curl.exe "$base/api/products/$id"` |
| POST | `/api/products` | Create a product | `curl.exe -X POST -H "Content-Type: application/json" --data-binary "@product.json" "$base/api/products"` |
| PUT | `/api/products/:id` | Replace a product | `curl.exe -X PUT -H "Content-Type: application/json" --data-binary "@product.json" "$base/api/products/$id"` |
| PATCH | `/api/products/:id` | Update selected fields | `curl.exe -X PATCH -H "Content-Type: application/json" --data-binary "@patch.json" "$base/api/products/$id"` |
| DELETE | `/api/products/:id` | Delete a product | `curl.exe -X DELETE "$base/api/products/$id"` |

Set `$base` to `http://localhost:3000` and `$id` to the ID of a test product returned by POST. For the write examples, create the temporary body files with these PowerShell commands:

```powershell
$base = 'http://localhost:3000'
Set-Content -Encoding ascii product.json '{"name":"Test Keyboard","category":"electronics","price":14000,"inStock":true}'
Set-Content -Encoding ascii patch.json '{"price":14500}'
```

POST returns a product ID in `data.id` and its URL in the `Location` header. Category filtering uses a case-insensitive exact match. Products are stored in `data/products.json`.

## Postman

Import `postman/assignment1.postman_collection.json` and run the requests in order. The create request stores the test product ID for the item requests. The delete request removes that test product. The collection includes four error cases.

## AI usage

I used ChatGPT to learn how the Node.js HTTP server works, draft the API implementation and README, and prepare and check the Postman requests and sample data.
