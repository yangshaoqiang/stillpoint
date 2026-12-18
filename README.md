# Stillpoint

**Find places by how they feel.**

Stillpoint is a quiet map for people who recharge in quiet. Instead of ranking
cafés, libraries and corners only by distance or stars, it ranks them by calm:
how quiet, how softly lit, how uncrowded, how welcome you are to stay, and how
well you can work there. Tell it what today needs — deep focus, recovery, slow
reading, or a soft conversation — and how much stimulation you can take, and
the list re-sorts around you.

Built for the AWS Amplify Your Ideas hackathon (Daily Life Enhancement).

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

1. Push this folder to a public GitHub repository.
2. In the AWS Amplify console, choose **Host web app** and connect the repo.
3. Amplify auto-detects Vite; `amplify.yml` in this repo pins the build:
   `npm ci`, `npm run build`, publish `dist/`.
4. Deploy. Keep the public URL live during judging.

## Status / next steps

- The Amplify skill proof and Amplify Data backend (community places and
  saved maps stored server-side) are a later step, pending the project
  owner's AWS account registration. Until then, user data lives in
  `localStorage` on the visitor's device.
- Sample places are illustrative demo data with editorial ratings, not live
  listings.

## Tech

React + Vite, no other runtime dependencies. English UI. Mobile-first,
responsive to desktop.
