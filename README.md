# Sangam Traders — ₹5 UPI QR content unlock + Admin page

This is a deployable starter project, **not a live hosted website**.

## Setup
1. Install Node.js 18+.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Set a long random `SESSION_SECRET` and a strong `ADMIN_PASSWORD`.
5. Run `npm start` and open `http://localhost:3000`.
6. Public page: `/` | Admin page: `/admin.html`

## Payment workflow
- Customer scans the included Sangam Traders QR, pays exactly ₹5 and submits the UTR/reference.
- A UTR submission is only a claim, not proof of payment.
- Admin signs in at `/admin.html`, checks the actual ₹5 credit in the bank account / Getepay merchant portal, then approves or rejects.
- Approving unlocks the full guide in the same browser session used to submit the UTR.

## Important limitations before public launch
- JSON file storage and Express's default in-memory session store are for demo/testing only.
- Use HTTPS, persistent database and session store, rate limiting, admin audit logs, backups, privacy policy, terms, support/refund details, and secure production secrets before public launch.
- This manual workflow does not automatically confirm UPI payments. For automatic unlocking, obtain a supported merchant API/webhook from the bank/payment provider and implement server-side verification.
- Do not approve based only on a screenshot or UTR. Confirm the actual bank credit.
