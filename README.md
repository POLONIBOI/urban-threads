# Urban Threads

A simple e-commerce web app for a fictional streetwear brand. Built with
HTML, CSS, JavaScript and Firebase (Auth + Firestore).

Categories: Hoodies, T-shirts, Sneakers, Accessories.

## Pages

- `index.html` - landing page
- `shop.html` - product list with category filter
- `login.html` - login + signup
- `cart.html` - cart and checkout

## Tech

- HTML, CSS (Grid + Flexbox, mobile responsive)
- Vanilla JavaScript (ES modules)
- Firebase Authentication (email/password and Google)
- Firebase Firestore (products + per-user cart)

## Run locally

1. Create your own Firebase project and paste the config into `js/firebase-config.js`.
2. Publish the rules from `firestore.rules` in the Firestore console.
3. Serve the folder (Firebase blocks `file://`):
   ```
   npx serve .
   ```
   or use the VS Code Live Server extension.
4. Open `http://localhost:5500`.
5. Sign up, then on the Shop page click "Seed sample products" to add demo data.

## Firebase setup

1. <https://console.firebase.google.com/> -> Add project -> name it `UrbanThreadsStore`.
2. Security -> Authentication -> enable Email/Password and Google.
3. Databases & Storage -> Firestore Database -> Create database (production mode).
4. Project settings -> Your apps -> Web -> register app and copy the config into `js/firebase-config.js`.
5. Firestore -> Rules -> paste `firestore.rules` -> Publish.
6. Authentication -> Settings -> Authorized domains -> add your Netlify domain after deploying.

## Deploy

Push to GitHub, then on Netlify import the repo. Publish directory: `.`
(already set in `netlify.toml`). Add the Netlify URL to Firebase
Authorized domains so login works in production.

## Firestore data model

```
products/{id}
  name, price, category, description, imageURL

users/{uid}
  email, name, createdAt, updatedAt
  cart: [ { id, name, price, category, imageURL, qty } ]
```
