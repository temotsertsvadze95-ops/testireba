# Threadline

A menswear shop in Georgian, built with Next.js. Payment is simulated, and switched off on the live (Vercel production) site.

Products, photos, orders and customer accounts are in MongoDB.

    cp .env.example .env.local   # then fill in the values
    npm run dev                  # the shop on http://localhost:3000, with the database in .env.local
    npm run dev:local            # the same, with a throwaway database on this computer
    npm run make-admin -- someone@example.com    # lets a registered customer open /admin
    npm test                     # the order tests need `npm run dev:local` running, else they are skipped

`dev:local` needs `mongod` installed and keeps its data in `.mongo`; delete that folder to start again.
`npm run build` reads the products, so the database must be reachable.

Emails are sent with Resend once `RESEND_API_KEY` and `EMAIL_FROM` are set. Without them, development prints
them in the terminal.

Before the first order, set the delivery prices in `/admin/delivery`.

- Order and stock rules: `lib/orders.ts`
- Admin panel: `app/admin`
- Payment: `lib/payment.ts`
- Accounts: `lib/auth.ts`
- Shop name: `app/layout.tsx`
- Product drawings: `components/garment-art.tsx`
- Checkout: `app/cart/actions.ts`
