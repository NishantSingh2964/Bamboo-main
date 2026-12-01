# Bamboo API

Standalone Express + TypeScript API for the Bamboo frontend.

## Development

```bash
npm install
Copy-Item .env.example .env
npm run dev
```

Set `MONGODB_URI` in `.env` to your MongoDB Atlas connection string, with
`VANA` as the database name. The API
connects to MongoDB before it starts listening; startup fails with a clear error
if the URI is missing or Atlas cannot be reached. Do not commit `.env`.

Clerk sign-in is available on the frontend at `/sign-in`; new users are managed
through the Clerk Dashboard. Keep both Clerk keys in this server's `.env`. The
Next.js app also needs `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and the unprefixed,
server-only `CLERK_SECRET_KEY` in its ignored `bamboo/.env.local` file because
its proxy protects routes. Never prefix the secret key with `NEXT_PUBLIC_` or
commit either `.env` file.
`GET /api/auth/me` returns the authenticated Clerk user and session IDs, or
`401 Unauthorized` when the request has no valid session.

The API starts on `http://localhost:4000` by default. Check `GET /api/health` for
a basic service status response. Set `PORT` and `CLIENT_ORIGIN` in `.env` to
configure the listening port and allowed frontend origin. `ADMIN_ORIGIN`
defaults to `http://localhost:3001` for the separate admin app; set it to the
admin deployment origin outside local development.

## Store API

All list endpoints accept `limit` (1–100, default 20) and `offset` (default 0).
Item prices and order totals are integer paise; the API currently supports INR.
The catalog is MongoDB-backed and remains separate from the existing Sanity
catalog used by the storefront.

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/items` | Public | List catalog items |
| `GET` | `/api/items/:itemId` | Public | Read one item |
| `POST` | `/api/items` | Admin | Add an item |
| `PATCH` | `/api/items/:itemId` | Admin | Update item fields |
| `DELETE` | `/api/items/:itemId` | Admin | Remove an item |
| `POST` | `/api/uploads/products` | Admin | Upload a product image to Cloudinary |
| `POST` | `/api/orders` | Signed in | Create a pending order |
| `GET` | `/api/orders` | Signed in | List own orders; admins see all |
| `GET` | `/api/orders/:orderId` | Owner or admin | Read an order |
| `PATCH` | `/api/orders/:orderId` | Owner or admin | Update a pending order; admins may also change status |
| `POST` | `/api/orders/:orderId/cancel` | Owner or admin | Cancel an eligible order |
| `GET` | `/api/users/me` | Signed in | Read own Clerk profile |
| `GET` | `/api/users` | Admin | List Clerk users |
| `GET` | `/api/users/:userId` | Self or admin | Read a Clerk user |
| `PATCH` | `/api/users/:userId/role` | Admin | Set a Clerk user's `user` or `admin` role |

Order creation accepts `items` as `{ "itemId": "...", "quantity": 1 }` entries
and a `shippingAddress` containing `fullName`, `email`, `phone`, `addressLine1`,
`addressLine2` (optional), `city`, `state`, `postalCode`, and `country`
(optional; defaults to India). Item IDs and quantities are validated against
MongoDB; prices and immutable item snapshots are generated server-side. No
payment processing or inventory reservation is performed.

Create an item with `name`, `slug`, and `priceInPaise`; `description`,
`category`, `imageUrl`, and `imagePublicId` are optional. To upload an image as
part of item creation or editing, send the item fields as text and attach an
`image` file in the same `multipart/form-data` request. The server uploads the
file to Cloudinary and saves its secure URL and public ID on the item. JSON
requests without a file remain supported.

```json
{
  "name": "Bamboo Bottle",
  "slug": "bamboo-bottle",
  "description": "Reusable bottle",
  "category": "Drinkware",
  "priceInPaise": 129900,
  "imageUrl": "https://res.cloudinary.com/your-cloud/image/upload/example.jpg",
  "imagePublicId": "bamboo/products/example"
}
```

For item requests with an image, select **Body → form-data** in Postman, add
the product fields and set the `image` field to **File**. Do not manually set
the multipart `Content-Type`; Postman adds its boundary automatically.
Alternatively, upload separately with `POST /api/uploads/products`. Set
`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and
`CLOUDINARY_API_SECRET` in `Server/.env`. Send
`POST /api/uploads/products` as `multipart/form-data` with a file field named
`image`; JPEG, PNG, and WebP files up to 5 MB are accepted. The response
contains `imageUrl` (Cloudinary's secure URL) and `imagePublicId`; include both
when creating or updating an item. Keep the Cloudinary API secret server-side.

Admins are users whose Clerk `privateMetadata.role` is `admin`, or whose Clerk
user ID appears in the server-only `ADMIN_CLERK_USER_IDS` environment variable.
Set that variable to one or more comma-separated Clerk user IDs to bootstrap
the first admin, then restart the API. Never accept role claims from a request
body; role changes are restricted to admins and stored in Clerk private
metadata. Item deletion does not remove item snapshots from existing orders.

Validation errors return `400`, unauthenticated requests return `401`,
unauthorized actions return `403`, missing records return `404`, and duplicate
slugs or invalid state transitions return `409`.

## Production

```bash
npm run build
npm start
```
