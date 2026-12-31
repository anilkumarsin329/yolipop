# YOLIPOP frontend

Frontend-only storefront for YOLIPOP prebiotic sparkling soda. There is no backend, database, real sign-in or payment.

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint
```

`npm run dev` is always slower than the real site. To judge speed, run the production version:

```bash
npm run build
npm start -- -p 3100   # http://localhost:3100
```

## Where to change things

| What | File |
| --- | --- |
| Site name, URL, contact email, Instagram link, navigation | `config/site.ts` |
| Products, packs, prices, delivery fee | `config/products.ts` |
| Flavour colours, names and tasting notes | `config/flavours.ts` |
| Reviews, benefits, nutrition notice | `config/content.ts` |
| Brand colours, fonts, buttons | `app/globals.css` |
| Homepage sections | `components/home/` |
| 3D cans, fruit and liquid | `components/three/` |

Can labels are finished images in `public/images/textures/`, so changing a name or colour in `config/` does not change the 3D cans. The code that drew them is kept in `design/can-artwork.ts`. `three` is pinned to an exact version because the reflections file, `studio-light.bin`, depends on it.

The cart lives in `store/cart.ts` and is saved in the browser's local storage.

## Admin preview

Open `/admin`. The login screen has a button that fills in the demo login, which is set in `config/admin.ts`.

- The login runs in the browser and protects nothing. Add real server-side sign-in before connecting real data, or remove `app/admin` before launch.
- Orders and customers are invented in `lib/admin/orders.ts`. Starting stock, discounts and reviews are in `config/admin.ts`.
- Changes are saved in this browser's localStorage and don't affect the shop. Settings has a reset button.
- Shop pages live in `app/(store)`, so the admin has its own layout. URLs are unchanged.

## Replace before launch

- Prices, pack sizes and delivery rules
- `url`, `contactEmail` and `instagramUrl` in `config/site.ts`
- Sample reviews (`reviews.isDemo` controls the "sample" label)
- Ingredient list and nutrition figures
- Draft privacy policy and terms
- Newsletter, contact, account and checkout, which only validate in the browser
