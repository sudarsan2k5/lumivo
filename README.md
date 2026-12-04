# Lumivo: website

The site is finished and works as is. WhatsApp and call buttons go to **+91 92181 13986**.

```
index.html      → the website
thank-you.html  → shown after someone books
config.js       → settings (already filled in)
script.js       → how the page works
styles.css      → the design
```

## How bookings reach you
1. A visitor picks a call (₹149 / ₹299 / ₹499) and a time, then enters their name and number.
2. WhatsApp opens with the booking already typed out, and they send it to you.
3. You reply, confirm the slot and send your UPI or payment details.

Quote-form leads arrive the same way: the visitor taps "Send this on WhatsApp".

## Put it online (free, about 2 minutes)
1. Go to https://app.netlify.com/drop
2. Drag this whole folder onto the page.
3. You get a live link. Use it as the website URL in your Meta ad.

(Optional) Buy a domain such as `lumivo.in` and connect it in Netlify.

## Optional extras (only if you want them later)
All of these are in `config.js`:
- `metaPixelId`: add your Meta Pixel ID so Meta can track bookings and improve your ads.
- `payment.links`: Razorpay payment links, so people pay online before booking.
- `payment.upiId`: your UPI ID, to show a "Pay by UPI" screen.
- `founderName`: your first name, to sign the note on the page.
- Prices of the three calls are under `tiers`.
