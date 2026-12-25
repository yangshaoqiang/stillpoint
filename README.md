# Stillpoint

**Find places by how they feel.**

- **Live app:** https://stillpoint.amplify.app
- **Demo video (99 seconds):** https://youtu.be/XW4v_RxBCv8

Stillpoint is a quiet map for people who recharge in quiet. Instead of ranking
cafés, libraries and corners only by distance or stars, it ranks them by calm:
how quiet, how softly lit, how uncrowded, how welcome you are to stay, and how
well you can work there. Tell it what today needs — deep focus, recovery, slow
reading, or a soft conversation — and how much stimulation you can take, and
the list re-sorts around you.

Built for the AWS Amplify Your Ideas hackathon (Daily Life Enhancement) and
deployed on AWS Amplify's free tier. The official AWS Amplify skill from the
AWS Agent Toolkit was installed and used to review the `amplify.yml` build
configuration before submission; the configuration needed no changes and the
local production build passed.

## Features

- Mood check-in + stimulation slider; weighted match scores truly re-sort places
- Search, type filter, minimum quiet score, and "open now" (from hours data)
- Place detail with a quiet score and five feeling dimensions
- Save places to your quiet map (persisted in `localStorage`)
- Add your own quiet place with validation and duplicate checking (persisted)
- Download a share-card PNG generated on a canvas from your saved places
- 13 sample places with editorial calm ratings, clearly labelled as sample data

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build   # outputs dist/
npm run preview # preview the production build
```

## Deploy to AWS Amplify (free tier)

This repository is connected to AWS Amplify; `amplify.yml` pins the build:
`npm ci`, `npm run build`, publish `dist/`. The live deployment is at
https://stillpoint.amplify.app.

## Status / next steps

- Live and publicly reachable on AWS Amplify.
- User data (saved places, added places) lives in `localStorage` on the
  visitor's device; a server-side Amplify Data backend for community places
  and saved maps is the natural next step.
- Sample places are illustrative demo data with editorial ratings, not live
  listings.

## Tech

React + Vite, no other runtime dependencies. English UI. Mobile-first,
responsive to desktop.
