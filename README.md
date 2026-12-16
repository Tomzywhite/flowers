# For Michelle (Adenike) — From Tommy 💗

A mobile-first, interactive digital love gift built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, custom layered **SVG** florals, **HTML5 Canvas** atmospherics, and **Web Audio API** sound design.

---

## Personalizing `src/config.ts`

All editable content lives in one file: **`src/config.ts`**.

Open `src/config.ts` to customize:
- **Names & Cities**: `recipient` (`firstName`, `petName`, `waxSealInitial`, `city`) and `sender` (`name`, `city`).
- **Anniversary / Start Date**: `relationshipStartDate` (`"YYYY-MM-DD"`) — drives the live `"Together for X days"` counter on the letter.
- **Intro & Seed Prompts**: `intro.greeting`, `intro.seedPrompt`, `intro.subPrompt`.
- **Love Note**: `loveNote.salutation`, `loveNote.paragraphs` (look for the `[ADD MEMORY ...]` and `[ADD INSIDE JOKE ...]` placeholders), and `loveNote.closingLine`.
- **Easter Egg**: `easterEgg.tapsRequired` and `easterEgg.message` (revealed when tapping a rose).
- **Colors & Timings**: `colors` and `timing`.

---

## Running Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser (or test mobile view at `390px` width in DevTools).

---

## Building & Deploying to Netlify

The project is configured for **static export** (`output: "export"` in `next.config.ts`) and includes `netlify.toml`.

### Option A: Git-connected Netlify Deploy
1. Push this repository to GitHub/GitLab/Bitbucket.
2. Connect the repo in Netlify — `netlify.toml` automatically sets:
   - **Build command**: `npm run build`
   - **Publish directory**: `out`

### Option B: Manual Drag-and-Drop
1. Run:
   ```bash
   npm run build
   ```
2. Drag the generated `out/` folder into [app.netlify.com/drop](https://app.netlify.com/drop).
