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
commit either `.env` file. Set `NEXT_PUBLIC_API_URL=http://localhost:4000` in
that file for local storefront-to-API requests; use the deployed API origin in
production. Set `SUPER_ADMIN_EMAIL` in this server's `.env` to the verified
primary email address of the sole super administrator. The backend derives
that role from Clerk and does not allow it to be changed through role APIs.
The API will not start if this setting is missing.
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
Storefront products and categories are served from MongoDB. Sanity remains
available for editorial content.

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/items` | Public | List catalog items |
| `GET` | `/api/items/:itemId` | Public | Read one item |
| `POST` | `/api/items` | Admin | Add an item |
| `PATCH` | `/api/items/:itemId` | Admin | Update item fields |
| `DELETE` | `/api/items/:itemId` | Admin | Remove an item |
| `GET` | `/api/occasions` | Public | List visible occasions with product counts |
| `GET` | `/api/occasions/:slug/products` | Public | List products tagged for an occasion |
| `GET` | `/api/occasions/manage` | Admin | List all occasions |
| `POST` | `/api/occasions` | Admin | Create an occasion |
| `PATCH` | `/api/occasions/:occasionId` | Admin | Update an occasion |
| `DELETE` | `/api/occasions/:occasionId` | Admin | Delete an occasion and remove its product assignments |
| `GET` | `/api/favorites` | Signed in | List the signed-in user's saved products |
| `POST` | `/api/favorites` | Signed in | Save or refresh a product in the user's favorites |
| `DELETE` | `/api/favorites/:slug` | Signed in | Remove a product from the user's favorites |
| `POST` | `/api/uploads/products` | Admin | Upload a product image to Cloudinary |
| `GET` | `/api/orders` | Signed in | List own orders; admins see all |
| `GET` | `/api/orders/:orderId` | Owner or admin | Read an order |
| `PATCH` | `/api/orders/:orderId` | Owner or admin | Update a pending order; admins may also change status |
| `POST` | `/api/orders/:orderId/cancel` | Owner or admin | Cancel an eligible order |
| `GET` | `/api/users/me` | Signed in | Read own Clerk profile |
| `GET` | `/api/users/me/profile` | Signed in | Read saved checkout contact and delivery details |
| `GET` | `/api/users` | Admin | List Clerk users |
| `GET` | `/api/users/:userId` | Self or admin | Read a Clerk user |
| `PATCH` | `/api/users/:userId/role` | Super admin | Set a Clerk user's `user` or `admin` role |
| `GET` | `/api/admin-access-requests/me` | Signed in | Read own one-time admin access request |
| `POST` | `/api/admin-access-requests` | Signed in | Submit an admin access request once |
| `GET` | `/api/admin-access-requests` | Super admin | List access requests; supports `status`, `limit`, and `offset` |
| `POST` | `/api/payments/checkout-session` | Signed in | Create a server-priced Stripe Checkout Session |
| `GET` | `/api/payments/checkout-session/:sessionId` | Session owner | Confirm a Checkout Session and read its order status |
| `POST` | `/api/payments/webhook` | Stripe signature | Verify Stripe events, mark paid orders, and send receipts |
| `PATCH` | `/api/admin-access-requests/:requestId/decision` | Super admin | Approve or reject a pending request |

Set `STRIPE_SECRET_KEY` and the webhook signing secret in the server `.env`.
`STRIPE_WEBHOOK_SECRET` is the documented variable name; the misspelled
`STRIPE_WEBHOOK_SECRE` is also accepted for compatibility. Configure the Stripe
webhook endpoint as `https://<api-origin>/api/payments/webhook` and subscribe to
`checkout.session.completed`, `checkout.session.async_payment_succeeded`,
`checkout.session.async_payment_failed`, and `checkout.session.expired`.
For local development, forward Stripe CLI events to
`http://localhost:4000/api/payments/webhook`.

The storefront redirects customers to Stripe-hosted Checkout; the publishable
key is not needed for this redirect flow. Stripe receives item prices from the
MongoDB catalog, never from browser-submitted price values. Until shipping and
tax rules are configured, Checkout charges the items subtotal only. SMTP uses
`SMTP_USER`, `SMTP_PASS`, and `SENDER_EMAIL`; `SMTP_HOST` defaults to
`smtp-relay.brevo.com` and `SMTP_PORT` defaults to `587`. For Brevo, use the
SMTP login and SMTP key shown in Brevo's SMTP settings (not an API key); the
sender address must be verified in Brevo. A successful payment is
confirmed by a verified Stripe webhook and triggers an idempotency-guarded
receipt email. Delivery details entered at checkout are saved to the signed-in
customer profile and can be reused on a later checkout.
After changing server environment values, restart the API.

`POST /api/orders` no longer creates unpaid orders; orders must begin through
Stripe Checkout. Order line items and amounts are revalidated against published
MongoDB products when a session is created. `GET /api/orders` optionally accepts
`paymentStatus=paid|unpaid|failed|expired` to filter orders.

Favorites are stored separately from catalog products and scoped to the
authenticated Clerk user. Each favorite contains a product slug and display
snapshot so it remains in that user's list until they explicitly remove it.
`GET /api/favorites` accepts the standard `limit` and `offset` parameters.
`POST /api/favorites` accepts `slug`, `name`, `priceInPaise`, and optional
`category`, `compareAtPriceInPaise`, and `imageUrl` fields.

Categories are stored in MongoDB and managed from the admin portal. Public
`GET /api/categories` returns only categories enabled for the storefront;
admin-only `GET /api/categories/manage`, `POST /api/categories`,
`PATCH /api/categories/:categoryId`, and `DELETE /api/categories/:categoryId`
support management. Category names are used to assign products. Renaming a
category updates its product assignments, and deleting a category with assigned
products returns `409` until those products are reassigned.

Category cover images are independent of product images. Include an `image`
file in the category create or update `multipart/form-data` request; it is
uploaded to Cloudinary under `bamboo/categories`, and the saved category keeps
its secure `imageUrl` and `imagePublicId`. The storefront uses that image for
the category collection card. Product images remain attached to individual
products under `bamboo/products`.

Occasions are separate from product categories: categories describe what a
product is, while occasions describe when or why it may be gifted. Products can
be assigned to multiple occasions using `occasionIds` (an array of occasion
record IDs in JSON requests; comma-separated IDs in multipart requests).
Visible occasions with assigned products appear in the storefront's Shop by
Occasion navigation, homepage cards, and occasion landing pages. Occasion cover
images are optional and upload to Cloudinary under `bamboo/occasions`.

To copy the existing Sanity catalog into MongoDB, set
`NEXT_PUBLIC_SANITY_PROJECT_ID` and `NEXT_PUBLIC_SANITY_DATASET` in this
server's `.env`, then run the following from the `Server` directory:

```bash
npm run migrate:sanity-catalog
```

For a private Sanity dataset, also set `SANITY_API_READ_TOKEN`. The import
creates missing categories and products, skips products whose slugs already
exist, and does not modify or delete Sanity content. Existing MongoDB category
settings are preserved. Imported Sanity category image URLs are kept as
optional cover images; new category images can be uploaded to Cloudinary from
the admin portal. Sanity prices below 150 use the storefront's existing
conversion convention (multiply by 80); higher prices are treated as INR.
Review the source catalog and database before running the import.

Create an item with `name`, `slug`, `priceInPaise` (the selling price),
`compareAtPriceInPaise` (the MRP), and `costPriceInPaise` (the private internal
cost). MRP must be equal to or greater than the selling price. Cost price is
returned only by admin endpoints; it is excluded from all public catalog
responses. The storefront calculates its discount from MRP and selling price.
`isPublished` defaults to `true`; setting it to `false` hides the product from
public catalog, occasion listings, and checkout while keeping it available in
admin management. `homepageCollection` may be `trending` or `none`; pinned
items appear in the homepage Trending section. Legacy `featured-products`
values are still recognized. Recently Added is based on publish date, and
Most Loved is ranked by customer favorites. New items must
include exactly four image files in the `images` field of the same
`multipart/form-data` request. The server uploads them to Cloudinary in order;
the first image is saved as the product's hero image in both the gallery fields
and the legacy `imageUrl`/`imagePublicId` fields. When editing an item, omit
`images` to keep its current gallery, or attach exactly four files to replace
it. JSON requests without files remain supported for field-only updates.

```json
{
  "name": "Bamboo Bottle",
  "slug": "bamboo-bottle",
  "description": "Reusable bottle",
  "category": "Drinkware",
  "priceInPaise": 99900,
  "compareAtPriceInPaise": 129900,
  "costPriceInPaise": 45000,
  "isPublished": true,
  "homepageCollection": "trending"
}
```

For product creation or gallery replacement, select **Body → form-data** in
Postman, add the product fields, and add four `images` fields set to **File**.
Their order is preserved and determines which image is the hero. Do not
manually set the multipart `Content-Type`; Postman adds its boundary
automatically. `POST /api/uploads/products` remains a standalone single-image
upload utility and does not satisfy the four-image product creation requirement.
Set
`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and
`CLOUDINARY_API_SECRET` in `Server/.env`. Send
`POST /api/uploads/products` as `multipart/form-data` with a file field named
`image`; JPEG, PNG, and WebP files up to 5 MB are accepted. The response
contains `imageUrl` (Cloudinary's secure URL) and `imagePublicId`. Product
creation still requires four files on `POST /api/items`; this standalone
endpoint does not replace that gallery upload flow. Keep the Cloudinary API
secret server-side.

Admins are users whose Clerk `privateMetadata.role` is `admin`, or whose Clerk
user ID appears in the server-only `ADMIN_CLERK_USER_IDS` environment variable.
Set that variable to one or more comma-separated Clerk user IDs to bootstrap
other administrators, then restart the API. The configured super administrator
is immutable and is the only account allowed to approve access requests or
change user roles. Each Clerk user can submit one request; rejected requests
remain final. Never accept role claims from a request body; roles are stored in
Clerk private metadata. Item deletion does not remove item snapshots from
existing orders.

Validation errors return `400`, unauthenticated requests return `401`,
unauthorized actions return `403`, missing records return `404`, and duplicate
slugs or invalid state transitions return `409`.

## Production

```bash
npm run build
npm start
```
