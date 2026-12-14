# The Museum of Crypto Mistakes

**An exhibition of expensive lessons.**  
*Discover the mistake. Understand the lesson. Experience a better way.*

An interactive, guided digital museum built with React, TypeScript, Vite, and Tailwind CSS. Visitors walk through five fictional, historically grounded cryptocurrency security incidents, see how everyday clarity helps beginners get started through an educational MoonPay purchase walkthrough, and unlock a downloadable collectible visitor card.

## Exhibition Journey

1. **The Museum Entrance**: Architectural portal opening into the central gallery.
2. **The Exhibition Hall**: Sequential spotlighted gallery featuring five interactive wings:
   - **Exhibit 01: The $500 Typo** — Address poisoning, truncated previews, and transfer finality.
   - **Exhibit 02: The Free Airdrop** — Manufactured urgency, lookalike domains, and disguised wallet approvals.
   - **Exhibit 03: The Unlimited Approval** — Standing token allowances and why exact spending caps matter.
   - **Exhibit 04: The Project That Never Existed** — Unverified security seals, impossible yield promises, and token unlock schedules.
   - **Exhibit 05: The First Step** — Self-custody recovery phrase hygiene and guided onboarding clarity.
3. **A Better Way Forward (Meet MoonPay)**: Explains MoonPay's role as crypto payment infrastructure and walks through all seven educational stages of a guided purchase journey—starting directly or via a partner wallet, verification, asset and amount selection, destination wallet confirmation, payment and illustrative fee review, confirmation, and order tracking.
4. **Collectible Visitor Card**: Celebration sequence, personalized keepsake card with PNG canvas export, share options, and local visit progress saved in `localStorage`.
5. **Curator's Notes & Sources**: Primary educational references from Ethereum.org, MetaMask Support, and MoonPay documentation.

## Local Development

**Prerequisites:** Node.js 20.19+ (or 22.12+) and npm.

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser. No API keys, database, or backend server are required.

## Testing & Production Build

```bash
# Run unit tests for museum progression, allowance calculations, and address diffing
npm test

# Type-check with TypeScript
npm run lint

# Build static production bundle into dist/
npm run build

# Preview production bundle locally
npm run preview
```

## Static Deployment

This project builds to a self-contained static bundle in `dist/` (all gallery artwork in `src/assets/images/` is copied automatically into `dist/src/assets/images/` during `vite build`).

- **Vercel / Netlify / Cloudflare Pages**: Set build command to `npm run build` and output directory to `dist`. No environment variables are required.
- **GitHub Pages (root custom domain or root path)**: Publish the generated `dist/` folder as static assets. If deploying under a subpath (such as `/<repo-name>/`), configure `base` in `vite.config.ts` before building.

## Educational Notice

All exhibits, personas, sample wallet addresses, balances, quotes, and purchase stages inside this experience are strictly educational simulations. The application does not connect to live blockchains, collect identity documents or payment credentials, or execute real transactions. Availability of payment options, supported assets, and verification requirements in real-world products varies by region, eligibility, and flow.
