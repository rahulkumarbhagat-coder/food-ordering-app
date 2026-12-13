# Tomato: food ordering app

A full-stack (MERN) food-ordering app: browse a menu, build a cart, pay with Razorpay and track the order. A separate admin console manages dishes and orders.

| Folder | What it is |
|---|---|
| `frontend/` | Customer storefront (React + Vite) |
| `admin/` | Admin console: add or remove dishes, manage orders (React + Vite) |
| `backend/` | REST API (Express + MongoDB) |

## Try the live demo

> **This is a demo store, so no real money is ever charged.** Payments run on Razorpay **test mode**.

1. Open the site, sign up (any email and password), add dishes to the cart and go to checkout.
2. Fill in a delivery address (any details) and press **Pay**.
3. In the Razorpay popup, use one of these:

| Method | Details |
|---|---|
| **Card** | `4100 2800 0000 1007`, any future expiry, any 3-digit CVV |
| **OTP / 3-D Secure** | Enter any value, then choose **Success** |
| **UPI** | `success@razorpay` (use `failure@razorpay` to see a failed payment) |
| **Netbanking** | Pick any bank, then choose **Success** |

4. After payment you land on **My orders**, where the order shows as **Paid**.

The checkout page shows these same details whenever the backend is on test keys.

## Run it locally

Needs Node 18+ and a MongoDB database (a free Atlas cluster works).

```bash
# 1. Backend: create backend/.env first (see below)
cd backend && npm install && npm start        # http://localhost:4000
node seed.js                                   # one-off: loads the 32 starter dishes

# 2. Storefront
cd frontend && npm install && npm run dev

# 3. Admin
cd admin && npm install && npm run dev
```

`backend/.env`:

```
MONGO_URL=mongodb+srv://<user>:<password>@<cluster>/<db>
JWT_SECRET=<long random string>
Razorpay_API_KEY=rzp_test_xxxxxxxx
Razorpay_API_SECRET=xxxxxxxx
```

Get test keys from the Razorpay Dashboard under **Account & Settings → API Keys**. The variable names are case-sensitive.

To point the frontend or admin at a local backend, create `.env.local` in that folder:

```
VITE_API_URL=http://localhost:4000
```

## Notes

- The hosted backend runs on a free tier, so the first request after a quiet spell can take up to a minute.
- Never commit `.env` files. They are gitignored.
