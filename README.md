# Pretty Petunia — Online Store

A simple, mobile-friendly fashion store. Customers browse, pick size & colour, add to bag,
choose **USA** or **International** delivery, and the full order is sent to the
store's **WhatsApp** (or by email). No server or database needed.

## Files
| File | What to edit |
|---|---|
| `js/config.js` | WhatsApp number, phone, email, location, social media links, delivery fees, currency rates, payment methods |
| `js/products.js` | Products: name, price (USD), sizes, colours, description, photo |
| `images/` | Put product photos here (create the folder), then set `image: "images/your-photo.jpg"` on the product |
| `assets/model-1.jpg, model-2.jpg` | Hero photos (free Unsplash licence — swap for your own anytime) |

## Before going live
1. In `js/config.js` replace the WhatsApp number (`15550123456`), email and the social links with the real ones.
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
