# Dilpreet Singh — Portfolio

Personal portfolio of Dilpreet Singh, web and Shopify developer.

**Live:** https://dilpreet-singh.vercel.app

## Highlights

- ASCII-rendered 3D hero on a plain 2D canvas, no WebGL (`components/home/AsciiCore.tsx`)
- Generative ambient soundtrack made with Web Audio, paused when the tab is hidden (`lib/ambient.ts`)
- Command menu (`Ctrl/Cmd + K` or `/`), page transitions and a custom cursor
- Respects reduced-motion settings
- Contact form that saves messages to a Google Sheet ([setup guide](CONTACT_FORM_SETUP.md))

## Stack

Next.js (App Router), React, TypeScript and CSS Modules, hosted on Vercel.

## Run locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000. Without the variables below, the contact form only pretends to send.

## Environment variables

| Name | Purpose |
| --- | --- |
| `CONTACT_SHEET_URL` | Google Apps Script web app URL that receives contact messages |
| `CONTACT_SHEET_SECRET` | Shared secret, identical to `SECRET` in the script |
| `NEXT_PUBLIC_SITE_URL` | Optional. Set it when using a custom domain |
