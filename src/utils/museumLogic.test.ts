import test from 'node:test';
import assert from 'node:assert/strict';
import {
  assignCharacterIdentity,
  buildVisitorReport,
  createInitialProgress,
  diffHexAddresses,
  EXHIBIT_SEQUENCE,
  getNextPendingExhibitId,
  recordBetterWayCompletion,
  recordExhibitCompletion,
  simulateAllowanceExposure,
} from './museumLogic';
import {
  getSegmentForCharIndex,
  getSegmentForRatio,
  splitNarrationSegments,
} from './narrationSegments';

test('getNextPendingExhibitId walks sequentially through all 5 exhibits', () => {
  let progress = createInitialProgress();
  assert.equal(getNextPendingExhibitId(progress), 'exhibit-001');

  progress = recordExhibitCompletion(progress, {
    exhibitId: 'exhibit-001',
    completed: true,
    deepInspected: true,
    inspectionHighlight: 'Revealed mismatched middle characters',
    completedAt: '2026-12-12T10:00:00.000Z',
  });
  assert.equal(getNextPendingExhibitId(progress), 'exhibit-002');
  assert.equal(progress.activeExhibitId, 'exhibit-002');

  for (const id of EXHIBIT_SEQUENCE) {
    progress = recordExhibitCompletion(progress, {
      exhibitId: id,
      completed: true,
      deepInspected: false,
      inspectionHighlight: 'Completed guided simulation',
      completedAt: '2026-12-12T10:01:00.000Z',
    });
  }
  assert.equal(getNextPendingExhibitId(progress), null);
});

test('assignCharacterIdentity deterministically selects all 4 character profiles from real exhibition interactions', () => {
  // 1. Vault Guardian: all 5 exhibits + Better Way + vault habits + >=3 deep inspections
  let guardian = createInitialProgress();
  for (const id of EXHIBIT_SEQUENCE) {
    guardian = recordExhibitCompletion(guardian, {
      exhibitId: id,
      completed: true,
      deepInspected: id === 'exhibit-001' || id === 'exhibit-003' || id === 'exhibit-005',
      inspectionHighlight: 'Inspected details',
      completedAt: '2026-12-12T10:00:00.000Z',
    });
  }
  guardian = recordBetterWayCompletion(guardian, {
    completed: true,
    selectedAsset: 'ETH',
    selectedAmount: '$100',
    walletMode: 'partner',
    paymentMethod: 'card',
    completedAt: '2026-12-12T10:02:00.000Z',
  });
  assert.equal(assignCharacterIdentity(guardian).id, 'vault-guardian');

  // 2. Chain Detective: deep forensic inspections on 001 / 002 / 004 without all 5 + Better Way
  let detective = createInitialProgress();
  detective = recordExhibitCompletion(detective, {
    exhibitId: 'exhibit-001',
    completed: true,
    deepInspected: true,
    inspectionHighlight: 'Diff lens check',
    completedAt: '2026-12-12T10:00:00.000Z',
  });
  detective = recordExhibitCompletion(detective, {
    exhibitId: 'exhibit-002',
    completed: true,
    deepInspected: true,
    inspectionHighlight: 'Lookalike domain inspected',
    completedAt: '2026-12-12T10:01:00.000Z',
  });
  assert.equal(assignCharacterIdentity(detective).id, 'chain-detective');

  // 3. Crypto Strategist: >=3 exhibits + Better Way without deep forensic threshold
  let strategist = createInitialProgress();
  for (const id of ['exhibit-001', 'exhibit-002', 'exhibit-003'] as const) {
    strategist = recordExhibitCompletion(strategist, {
      exhibitId: id,
      completed: true,
      deepInspected: false,
      inspectionHighlight: 'Observed',
      completedAt: '2026-12-12T10:00:00.000Z',
    });
  }
  strategist = recordBetterWayCompletion(strategist, {
    completed: true,
    selectedAsset: 'USDC',
    selectedAmount: '$100',
    walletMode: 'partner',
    paymentMethod: 'card',
    completedAt: '2026-12-12T10:03:00.000Z',
  });
  assert.equal(assignCharacterIdentity(strategist).id, 'crypto-strategist');

  // 4. Curious Explorer: early or standard tour
  let explorer = createInitialProgress();
  explorer = recordExhibitCompletion(explorer, {
    exhibitId: 'exhibit-001',
    completed: true,
    deepInspected: false,
    inspectionHighlight: 'Observed',
    completedAt: '2026-12-12T10:00:00.000Z',
  });
  assert.equal(assignCharacterIdentity(explorer).id, 'curious-explorer');
});

test('buildVisitorReport tracks full completion cleanly', () => {
  let progress = createInitialProgress();
  for (const id of EXHIBIT_SEQUENCE) {
    progress = recordExhibitCompletion(progress, {
      exhibitId: id,
      completed: true,
      deepInspected: false,
      inspectionHighlight: 'Completed simulation',
      completedAt: '2026-12-12T10:00:00.000Z',
    });
  }
  progress = recordBetterWayCompletion(progress, {
    completed: true,
    selectedAsset: 'ETH',
    selectedAmount: '$100 USD',
    walletMode: 'partner',
    paymentMethod: 'card',
    entryOrigin: 'partner',
    completedAt: '2026-12-12T10:05:00.000Z',
  });
  assert.equal(progress.betterWay?.entryOrigin, 'partner');

  const report = buildVisitorReport(progress);
  assert.equal(report.completedCount, 5);
  assert.equal(report.totalExhibits, 5);
  assert.equal(report.betterWayCompleted, true);
  assert.equal(report.exhibitionCompleted, true);
});

test('diffHexAddresses and simulateAllowanceExposure compute accurate forensic values', () => {
  const segments = diffHexAddresses(
    '0x71C4A9F201B448E3D9920144C28E1122AA3489A2',
    '0x71C47E009C1120A8B45F9981E34C0071BB9189A2'
  );
  assert.equal(segments.slice(2, 6).every((s) => s.matches), true);
  assert.equal(segments.slice(6, 38).some((s) => !s.matches), true);

  const unlimited = simulateAllowanceExposure(4200, 150, 'unlimited');
  assert.equal(unlimited.atRiskAmount, 4050);
  assert.equal(unlimited.riskSeverity, 'Total Exposure');
});

test('splitNarrationSegments breaks long MoonPay narration into compact progressive segments', () => {
  const moonPayPassage =
    "After everything you've seen, one thing becomes clear. Understanding crypto matters. Knowing what to look out for matters. But getting started shouldn't have to feel like solving a puzzle. Meet MoonPay. MoonPay is a financial technology company that builds payment infrastructure for crypto. It gives people ways to buy, sell and swap digital assets using familiar payment methods, while also powering crypto experiences inside supported wallets, apps and websites. Think of it as a bridge between the money you already use and the digital assets you want to access. The exact services, payment options, and steps depend on your location, eligibility, and the experience you choose.";

  const segments = splitNarrationSegments(moonPayPassage, 76);
  assert.ok(segments.length >= 7);
  for (const seg of segments) {
    assert.ok(seg.text.length <= 76, `Segment exceeded 76 chars: "${seg.text}" (${seg.text.length})`);
    assert.ok(seg.text.length > 0);
  }
  assert.equal(segments[0].startRatio, 0);
  assert.equal(segments[segments.length - 1].endRatio, 1);

  const first = getSegmentForRatio(segments, 0);
  const middle = getSegmentForRatio(segments, 0.5);
  const last = getSegmentForRatio(segments, 1);
  assert.equal(first?.text, segments[0].text);
  assert.ok(middle && middle.text !== first?.text);
  assert.equal(last?.text, segments[segments.length - 1].text);

  const byChar = getSegmentForCharIndex(segments, segments[2].startChar + 3);
  assert.equal(byChar?.text, segments[2].text);
});

