# Pretty Petunia — Online Store

A simple, mobile-friendly fashion store. Customers browse, pick size & colour, add to bag,
choose **Ghana** or **International** delivery, and the full order is sent to the
store's **WhatsApp** (or by email). No server or database needed.

## Files
| File | What to edit |
|---|---|
| `js/config.js` | WhatsApp number, phone, email, location, social media links, delivery fees, currency rates, payment methods |
| `js/products.js` | Products: name, section (women / men / kids), type, price (GH₵), sizes, colours, description, photo |
| `images/` | Put product photos here then set `image: "images/your-photo.jpg"` on the product |
| `assets/hero-*.jpg` | Women / Men / Kids photos on the home page (free Unsplash licence) |

## Before going live
1. In `js/config.js` replace the WhatsApp number (`233551234567`), email and the social links with the real ones.
2. Add real product photos and prices in `js/products.js`.
3. Check the delivery fees and currency rates.

## Preview on your computer
```
npx http-server -p 5500
```
Then open http://localhost:5500

## Put it online (free)
Upload the whole folder to **Netlify Drop** (app.netlify.com/drop), **GitHub Pages** or **Vercel**,
then connect the domain `prettypetunia.com`.
