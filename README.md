# Panda Creative Photography

Official portfolio and booking landing page for **Panda Creative Photography**, a wedding, baby shower, and milestone event photography studio based in Coimbatore, Tamil Nadu.

## Features

- **Scroll-Driven Hero Camera Showcase**: 126-frame 1920×1080 vintage film camera image sequence rendered onto a high-DPI HTML5 `<canvas>` with GSAP `ScrollTrigger` pinning, frame preloading, nearest-frame fallback, story caption cards, and `prefers-reduced-motion` support.
- **Interactive Polaroids Showcase**: 3D curved wall of customized student polaroids with subtle motion and discount badge.
- **Portfolio & Lightbox Gallery**: Categorized event photography showcase (`Wedding`, `Baby & Family`, `Events`) with full-screen lightbox viewing.
- **Services, Wedding Package & Frame Sizes**: Detailed service cards, wedding package breakdown, and visual frame size comparison guide.
- **Direct WhatsApp & Enquiry Integration**: Floating WhatsApp quick-chat button and booking enquiry section configured from a single content source of truth (`src/data/content.ts`).

## Technology Stack

- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite 6
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Animations**: GSAP + ScrollTrigger

## Project Structure

- `index.html` — Application HTML shell and Google Fonts (`Archivo`, `Cormorant Garamond`)
- `src/main.tsx` — React root mount
- `src/App.tsx` — Page layout assembling header, sections, and footer
- `src/data/content.ts` — Studio metadata, navigation links, services, packages, and hero story cards
- `src/data/photos.ts` — Portfolio gallery, hero slides, and polaroid photo references
- `src/hooks/useImageSequence.ts` — Dynamic frame sequence loader & preloader (`src/assets/hero-seq/`)
- `src/components/sections/` — Hero, Services, Gallery, Polaroids, FrameSizes, Contact, Loader, Lightbox
- `public/` — Static public images served directly from `/`

## Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/<your-username>/pandacreative.git
   cd pandacreative
   ```
2. Install dependencies:
   ```bash
   npm install
   ```

## Environment Variables

No private API keys or runtime secrets are required. All public studio metadata lives in `src/data/content.ts`.

If you configure optional build-time environment variables, copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

> **Security Note**: Never commit `.env` files or place private credentials in `VITE_*` variables, as Vite embeds `VITE_*` values into client-side static bundles.

## Development & Production Commands

- **Start local development server**:
  ```bash
  npm run dev
  ```
- **Type-check and build for production** (outputs to `dist/`):
  ```bash
  npm run build
  ```
- **Preview the production build locally**:
  ```bash
  npm run preview
  ```

## Deploying to Render (Static Site)

This project builds into a purely static bundle (`dist/`), ideal for **Render Static Sites**:

1. Push this repository to GitHub (`main` branch).
2. In the [Render Dashboard](https://dashboard.render.com/), click **New +** → **Static Site**.
3. Connect your GitHub account and select the **`pandacreative`** repository.
4. Configure the build settings:
   - **Name**: `pandacreative`
   - **Branch**: `main`
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`
5. Click **Create Static Site**. Render will automatically build and deploy updates on every push to `main`.
