import { ExhibitCatalogItem, ExhibitId, SourceReference } from '../types/museum';

export const HERO_ARTWORK = {
  imagePath: '/src/assets/images/hero_museum_vault_1797116056918.jpg',
  imageAlt:
    'Contemporary museum gallery hall featuring an illuminated glass vitrine holding a brass and dark crystal ledger monument',
  caption: 'Central Rotunda, Permanent Collection of Digital Finality',
};

export const MUSEUM_SOURCES: Record<string, SourceReference> = {
  ethSecurity: {
    title: 'Ethereum Security and Scam Prevention',
    publisher: 'Ethereum.org',
    url: 'https://ethereum.org/security/',
    relevance:
      'Foundational guidance on verifying transactions, avoiding phishing portals, and protecting wallets.',
  },
  ethFaq: {
    title: 'Ethereum Community Support FAQ',
    publisher: 'Ethereum.org',
    url: 'https://ethereum.org/community/support/faq/',
    relevance:
      'Explains transaction finality, why confirmed transfers cannot be reversed, and beginner safety.',
  },
  metamaskSupport: {
    title: 'MetaMask User Support and Safety Knowledge Base',
    publisher: 'MetaMask Support',
    url: 'https://support.metamask.io/',
    relevance:
      'Practical documentation covering phishing indicators, signature prompts, and wallet configuration.',
  },
  metamaskApprovals: {
    title: 'How to Revoke Smart Contract Allowances and Token Approvals',
    publisher: 'MetaMask Support',
    url: 'https://support.metamask.io/hc/en-us/articles/4446106184731',
    relevance:
      'Explains ERC20 token spending approvals, unlimited allowance exposure, and how to revoke permissions.',
  },
  moonpayBuy: {
    title: 'Buy Crypto with MoonPay',
    publisher: 'MoonPay Official',
    url: 'https://www.moonpay.com/buy',
    relevance:
      'Overview of guided currency to cryptocurrency purchases, supported assets, and payment options.',
  },
  moonpayGuide: {
    title: 'How do I buy cryptocurrency with MoonPay?',
    publisher: 'MoonPay Help Center',
    url: 'https://support.moonpay.com/en/articles/380500-how-do-i-buy-cryptocurrency-with-moonpay',
    relevance:
      'Step by step documentation on choosing an asset, entering an amount, adding or filling a wallet address, reviewing fees, and confirming.',
  },
  moonpayWallet: {
    title: 'How do I get a wallet address?',
    publisher: 'MoonPay Help Center',
    url: 'https://support.moonpay.com/en/articles/380813-how-do-i-get-a-wallet-address',
    relevance:
      'Explains external self-custody wallets versus MoonPay wallet options and how to confirm a receiving address before buying.',
  },
};

export const EXHIBITS: ExhibitCatalogItem[] = [
  {
    id: 'exhibit-001',
    number: 'Exhibit 01',
    galleryWing: 'Wing I, Transfer Finality',
    title: 'The $500 Typo',
    subtitle: 'Address poisoning, truncation, and irreversible transfers.',
    themeLabel: 'Destination Verification',
    imagePath: '/src/assets/images/exhibit_typo_tablets_1797116059200.jpg',
    imageAlt:
      'Two nearly identical brass and obsidian tablets standing side by side on a stone plinth, one bearing a fine golden fracture',
    placardCaption: 'Dual Obsidian Tablets, Fictional Simulation.',
    fictionalNotice:
      'Fictional simulation created for education. Names, balances, and sample addresses are illustrative.',
    openingNarration:
      'Exhibit one. The five hundred dollar typo. Watch how a single copied address from recent wallet activity leads to an irreversible loss.',
    openingCues: [
      { id: '001-intro', phrase: 'Exhibit one', fallbackRatio: 0 },
      { id: '001-feed', phrase: 'recent wallet activity', fallbackRatio: 0.42 },
    ],
    summary:
      'Elena copied a recipient address from her recent wallet activity instead of her saved address book, sending 500 USDC into a lookalike trap.',
    whatHappenedTitle: 'Why $500 Vanished in One Click',
    whatHappenedBody:
      'Public blockchains settle transfers permanently without a central desk to undo mistakes. Attackers send tiny decoy transfers from lookalike addresses that share the same first and last four characters, knowing wallet previews hide the 32 mismatched characters in the middle.',
    lessonTitle: 'Verify Full Destinations Before Sending',
    lessonBody:
      'Always use saved address books, hardware screen verification, or trusted wallet address filling instead of copying raw strings from activity feeds.',
    keyTakeaways: [
      'Never copy destination addresses directly from transaction history.',
      'Check middle characters carefully, not only the first and last characters.',
      'Send a small test transfer before moving significant funds to a new destination.',
    ],
    betterWayBridge:
      'Guided onboarding inside a connected wallet application can fill your receiving address automatically, helping prevent manual copy and paste errors.',
    sources: [MUSEUM_SOURCES.ethSecurity, MUSEUM_SOURCES.ethFaq],
  },
  {
    id: 'exhibit-002',
    number: 'Exhibit 02',
    galleryWing: 'Wing II, Social Engineering',
    title: 'The Free Airdrop',
    subtitle: 'Manufactured urgency and disguised wallet permissions.',
    themeLabel: 'Phishing Signatures',
    imagePath: '/src/assets/images/exhibit_airdrop_vessel_1797116058654.jpg',
    imageAlt:
      'Gilded porcelain vessel suspended by thin metallic threads above a dark reflective obsidian basin',
    placardCaption: 'Gilded Vessel Over Dark Water, Fictional Simulation.',
    fictionalNotice:
      'Fictional simulation created for education. The airdrop message, domain, and wallet prompt are illustrative.',
    openingNarration:
      'Exhibit two. The free airdrop. Follow how an urgent bonus link disguises an asset transfer permission inside a familiar browser window.',
    openingCues: [
      { id: '002-intro', phrase: 'Exhibit two', fallbackRatio: 0 },
      { id: '002-inbox', phrase: 'urgent bonus link', fallbackRatio: 0.36 },
    ],
    summary:
      'Marcus received an urgent message promising 2,400 bonus tokens through a lookalike claim portal requesting a hidden wallet permission.',
    whatHappenedTitle: 'A Free Gift That Hands Over Access',
    whatHappenedBody:
      'Phishing portals often show a standard browser security padlock, which only confirms encrypted traffic rather than authentic ownership. Behind the countdown timer, the claim button triggered a permission that gave an outside address full control over existing collectibles.',
    lessonTitle: 'Slow Down and Read Every Signature Request',
    lessonBody:
      'Confirm announcements directly through official channels and immediately reject any reward claim asking for permission over assets you already hold.',
    keyTakeaways: [
      'A browser padlock never proves a site is genuine. Inspect exact domain spelling.',
      'Short countdown timers are designed to rush your judgment.',
      'Claiming a legitimate reward never requires granting transfer authority over existing assets.',
    ],
    betterWayBridge:
      'Using a clear, familiar purchase interface helps newcomers avoid unverified third party links, though vigilance on outside websites always remains essential.',
    sources: [MUSEUM_SOURCES.metamaskSupport, MUSEUM_SOURCES.ethSecurity],
  },
  {
    id: 'exhibit-003',
    number: 'Exhibit 03',
    galleryWing: 'Wing III, Standing Permissions',
    title: 'The Unlimited Approval',
    subtitle: 'When a convenience permission outlives your memory.',
    themeLabel: 'Contract Allowances',
    imagePath: '/src/assets/images/exhibit_unlimited_lock_1797116057917.jpg',
    imageAlt:
      'Bronze and smoked glass mechanical vault lock with exposed brass gears extending into dark shadow',
    placardCaption: 'Perpetual Key Mechanism, Fictional Simulation.',
    fictionalNotice:
      'Fictional simulation created for education. Contract names, values, and balances are illustrative.',
    openingNarration:
      'Exhibit three. The unlimited approval. See how a small routine swap quietly leaves an entire wallet balance exposed months later.',
    openingCues: [
      { id: '003-intro', phrase: 'Exhibit three', fallbackRatio: 0 },
      { id: '003-swap', phrase: 'routine swap', fallbackRatio: 0.38 },
    ],
    summary:
      'To trade just 150 DAI, Jordan encountered a default wallet approval requesting unlimited spending access across his entire 4,200 DAI balance.',
    whatHappenedTitle: 'Convenience Creates Standing Exposure',
    whatHappenedBody:
      'Many decentralized apps suggest an unlimited spending allowance so users skip future approval prompts. That standing permission stays active indefinitely, meaning if the contract is exploited months later, remaining tokens can be drained without asking again.',
    lessonTitle: 'Cap Allowances and Review Old Permissions',
    lessonBody:
      'Read what a signature authorizes before confirming, set spending caps to the exact amount you intend to trade, and revoke dormant permissions regularly.',
    keyTakeaways: [
      'Check the spending limit on every token approval dialog before signing.',
      'An unused unlimited approval stays risky long after your trade ends.',
      'Review and revoke outdated smart contract allowances periodically.',
    ],
    betterWayBridge:
      'Buying cryptocurrency directly into your wallet through a straightforward purchase flow settles funds cleanly without asking for open ended trading approvals.',
    sources: [MUSEUM_SOURCES.metamaskApprovals, MUSEUM_SOURCES.ethSecurity],
  },
  {
    id: 'exhibit-004',
    number: 'Exhibit 04',
    galleryWing: 'Wing IV, Illusion and Due Diligence',
    title: 'The Project That Never Existed',
    subtitle: 'Architectural grandiosity built over an empty vault.',
    themeLabel: 'Claim Verification',
    imagePath: '/src/assets/images/exhibit_phantom_vitrine_1797116060736.jpg',
    imageAlt:
      'Empty illuminated glass museum vitrine beside a drafting table with blank parchment scrolls and brass dividers',
    placardCaption: 'Vacant Vitrine and Unverified Blueprints, Fictional Simulation.',
    fictionalNotice:
      'Fictional simulation created for education. Aurelia Layer and its materials are entirely fictional.',
    openingNarration:
      'Exhibit four. The project that never existed. Inspect how polished promises and static badges conceal an empty treasury.',
    openingCues: [
      { id: '004-intro', phrase: 'Exhibit four', fallbackRatio: 0 },
      { id: '004-seals', phrase: 'static badges', fallbackRatio: 0.42 },
    ],
    summary:
      'A glossy new protocol advertised guaranteed monthly returns and a fair launch while hiding broken audit links and immediate insider token unlocks.',
    whatHappenedTitle: 'Polish Masked an Empty Vault',
    whatHappenedBody:
      'Fabricated ventures rely on authoritative visual polish, clickable seals that point nowhere, and impossible yield guarantees to pull in deposits before insiders withdraw everything.',
    lessonTitle: 'Verify Claims at the Primary Source',
    lessonBody:
      'Check security reports directly on the auditing firm website, inspect token unlock schedules, and treat any guaranteed high return as an immediate warning.',
    keyTakeaways: [
      'Guaranteed fixed returns without transparent risk cannot endure.',
      'Verify security audits directly with the auditor rather than trusting embedded logos.',
      'Compare fair launch marketing against actual insider allocation schedules.',
    ],
    betterWayBridge:
      'Established purchase platforms focus on transparent access to recognized digital assets rather than speculative promises, while personal research remains vital.',
    sources: [MUSEUM_SOURCES.ethSecurity, MUSEUM_SOURCES.ethFaq],
  },
  {
    id: 'exhibit-005',
    number: 'Exhibit 05',
    galleryWing: 'Wing V, The Threshold',
    title: 'The First Step',
    subtitle: 'Beginner confusion, self custody, and a clearer way to begin.',
    themeLabel: 'Guided Onboarding',
    imagePath: '/src/assets/images/exhibit_first_step_arch_1797116058077.jpg',
    imageAlt:
      'Carved limestone staircase ascending through a stone arch toward a warm sunlit gallery doorway',
    placardCaption: 'Threshold Steps, Fictional Simulation.',
    fictionalNotice:
      'Fictional simulation created for education. Clara’s recovery words, balances, and sample checkout summary are illustrative.',
    openingNarration:
      'Exhibit five. The first step. Guide Clara past early confusion toward secure recovery habits and a clear first purchase.',
    openingCues: [
      { id: '005-intro', phrase: 'Exhibit five', fallbackRatio: 0 },
      { id: '005-recovery', phrase: 'secure recovery habits', fallbackRatio: 0.42 },
    ],
    summary:
      'Clara wanted to purchase her first 100 dollars of ETH safely, yet felt overwhelmed by recovery words, network menus, and dense trading screens.',
    whatHappenedTitle: 'Complexity Triggers Early Mistakes',
    whatHappenedBody:
      'When newcomers confront crowded order books, confusing network selectors, and unguided address pasting, avoidable errors such as saving recovery phrases in cloud photos happen before they even get started.',
    lessonTitle: 'Pair Offline Custody With Clear Purchase Guidance',
    lessonBody:
      'Keep your recovery words strictly offline, confirm your destination wallet and network carefully, and choose transparent step by step guidance designed for clarity.',
    keyTakeaways: [
      'Store recovery words offline on paper or metal, never in cloud photos or email.',
      'Confirm your receiving address and selected network before completing payment.',
      'Never enter or share your recovery phrase with any checkout form or person.',
    ],
    betterWayBridge:
      'A well-structured entry journey breaks the first purchase into clear, sequential steps: choose a starting flow, verify details, review transparent fees, and confirm your public destination address.',
    sources: [
      MUSEUM_SOURCES.ethFaq,
      MUSEUM_SOURCES.ethSecurity,
    ],
  },
];

export const EXHIBIT_ORDER: ExhibitId[] = EXHIBITS.map((item) => item.id);

export const EXHIBIT_MAP: Record<ExhibitId, ExhibitCatalogItem> = EXHIBITS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<ExhibitId, ExhibitCatalogItem>
);
