# Fleegl Quotation Configurator

A lightweight React (Vite + TypeScript + Tailwind) web app to build room-by-room interior quotations with Manual/Modular finishes and False Ceiling calculations.

## Features
- Add room items (Wardrobe, Loft, TV Unit, Bed, etc.)
- Choose Finish (Manual/Modular) & Type (Box/Frame/Paneling)
- Enter Length × Height → auto Area, Rate, Amount
- False Ceiling (Length × Width) @ ₹60/SFT
- GST, Advance, Balance
- Export CSV (open in Excel) or Print (to PDF)

## Local Development
```
npm install
npm run dev
```
Open http://localhost:5173

## Build
```
npm run build
npm run preview
```

## Deploy on Vercel
1. Push this folder to a GitHub repo.
2. Vercel → New Project → Import → Framework: Vite (auto).
3. Build: `npm run build` | Output: `dist`.
4. Deploy and map `quote.fleegl.com` (optional) via CNAME.
