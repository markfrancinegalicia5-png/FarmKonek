# FarmKonek

FarmKonek is a responsive React web app that brings a farmer community feed into a local produce marketplace. Its warm green, cream, and harvest-red palette follows the supplied FarmKonek screens.

The supplied `public/farmers.avif` photo is used on the sign-in panel, overview banner, marketplace banner, and community hero.
The supplied tomato, lettuce, eggplant, and pumpkin photos in `public/` are used in produce, order, and feed cards.

## Run locally

```sh
npm install
npm run dev
```

## Included screens

- Sign-in and sign-up entry screens (local preview only)
- Overview and fresh-produce marketplace
- Community feed with topic filters, search, post creation, likes, comments, and sharing
- Member profile, notifications, and orders
- Creator studio preview for editing and removing posts
- Community guidelines

The app is currently a front-end demo with sample content and in-memory state. Sign-in only opens the local preview; credentials are not verified or sent to a server. Authentication, a shared database/API, real payments, and secured admin permissions are not configured.
