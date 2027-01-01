# Threadline

A menswear shop in Georgian, built with Next.js. Checkout is a demo: orders are not saved or charged.

Products and customer accounts are in MongoDB.

    cp .env.example .env.local   # then fill in the values
    npm run dev                  # the shop on http://localhost:3000, with the database in .env.local
    npm run dev:local            # the same, with a throwaway database on this computer
    npm test                     # cart logic

`dev:local` needs `mongod` installed and keeps its data in `.mongo`; delete that folder to start again.
`npm run build` reads the products, so the database must be reachable.

Password reset emails are not sent yet. In development the link is printed in the terminal.

- Products: the `products` collection; its fields are the `Product` type in `lib/shop.ts`
- Accounts: `lib/auth.ts`
- Shop name: `app/layout.tsx`
- Product drawings: `components/garment-art.tsx`
- Checkout: `app/cart/actions.ts`
