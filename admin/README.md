# VANA Admin Portal

The admin portal uses the same Clerk application as the storefront and runs on
`http://localhost:3001` by default.

## Local setup

Add these values to `admin/.env`:

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
NEXT_PUBLIC_API_URL=http://localhost:4000
```

Use the same Clerk keys as the storefront. Keep the secret key server-side and
never prefix it with `NEXT_PUBLIC_`. The backend must be running, and its
`ADMIN_ORIGIN` must allow the portal origin (defaults to
`http://localhost:3001`).

Start the portal from this directory:

```bash
pnpm install
pnpm dev
```

The root route (`/`) is the sign-in page. The dashboard checks the authenticated
Clerk user against `GET /api/users/me`. Configure the sole, protected
super-administrator with `SUPER_ADMIN_EMAIL` in `Server/.env`; it must match
that Clerk user's verified primary email. Other users with the backend admin
role can enter the portal. Signed-in users without admin access can submit one
request, which the super administrator can approve or reject from the bell
notifications page. Role changes are also restricted to the super administrator.

Product, order, and user screens use the Express API. Product prices are stored
as paise, and product images upload directly to Cloudinary through the backend.

## Production deployment

Set the Vercel project root directory to `admin`. Configure
`NEXT_PUBLIC_API_URL=https://<deployed-api-origin>` and the production Clerk
keys in the Vercel project's environment variables. Do not use `localhost` in
a deployed portal. Configure the API's `ADMIN_ORIGIN` to the deployed admin
origin and `CLIENT_ORIGIN` to the deployed storefront origin.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
