import { useEffect, useLayoutEffect, useState } from 'react';
import { BetterWayForward } from './components/BetterWayForward';
import { CuratorsNotes } from './components/CuratorsNotes';
import { ExhibitionHall } from './components/ExhibitionHall';
import { ExhibitShell } from './components/ExhibitShell';
import { Exhibit001Typo } from './components/exhibits/Exhibit001Typo';
import { Exhibit002Airdrop } from './components/exhibits/Exhibit002Airdrop';
import { Exhibit003Approval } from './components/exhibits/Exhibit003Approval';
import { Exhibit004Phantom } from './components/exhibits/Exhibit004Phantom';
import { Exhibit005FirstStep } from './components/exhibits/Exhibit005FirstStep';
import { MuseumAudioBar } from './components/MuseumAudioBar';
import { MuseumEntrance } from './components/MuseumEntrance';
import { MuseumHeader } from './components/MuseumHeader';
import { VisitorReport } from './components/VisitorReport';
import { EXHIBIT_MAP } from './data/exhibits';
import {
  AudioStage,
  BetterWayRecord,
  ExhibitAttemptRecord,
  ExhibitId,
  MuseumView,
  NarrationCue,
  SfxKind,
  VisitorProgress,
} from './types/museum';
import { museumAudio } from './utils/museumAudio';
import { useNarrationSync } from './utils/useNarrationSync';
import {
  clearVisitorProgress,
  getNextPendingExhibitId,
  loadVisitorProgress,
  recordBetterWayCompletion,
  recordExhibitCompletion,
  saveVisitorProgress,
} from './utils/museumLogic';

function getInitialView(): MuseumView {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      return 'hall';
    }
  }
  return 'entrance';
}

function viewToAudioStage(view: MuseumView): AudioStage {
  switch (view) {
    case 'entrance':
      return 'entrance';
    case 'hall':
    case 'notes':
      return 'hall';
    case 'exhibit':
      return 'simulation';
    case 'better-way':
      return 'better-way';
    case 'report':
      return 'achievement';
  }
}

export default function App() {
  const [progress, setProgress] = useState<VisitorProgress>(() =>
    loadVisitorProgress()
  );
  const [currentView, setCurrentView] = useState<MuseumView>(getInitialView);
  const [activeExhibitId, setActiveExhibitId] = useState<ExhibitId>(
    () => loadVisitorProgress().activeExhibitId
  );
  const [replayNonce, setReplayNonce] = useState<number>(0);
  const [hasInteracted, setHasInteracted] = useState<boolean>(false);
  const [captionText, setCaptionText] = useState<string>('');
  const [celebrateOnReport, setCelebrateOnReport] = useState<boolean>(false);
  const { narrationStatus } = useNarrationSync();

  useEffect(() => {
    museumAudio.setCaptionListener((text) => setCaptionText(text));
    return () => {
      museumAudio.setCaptionListener(null);
      museumAudio.stopNarration();
    };
  }, []);

  useEffect(() => {
    museumAudio.syncPreferences(
      progress.audio.soundEnabled,
      progress.audio.narrationEnabled
    );
  }, [progress.audio.soundEnabled, progress.audio.narrationEnabled]);

  useEffect(() => {
    museumAudio.setStage(viewToAudioStage(currentView));
  }, [currentView]);

  useLayoutEffect(() => {
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    window.scrollTo(0, 0);
    const raf = requestAnimationFrame(() => {
      window.scrollTo(0, 0);
    });
    return () => cancelAnimationFrame(raf);
  }, [currentView, activeExhibitId, celebrateOnReport]);

  const unlockAudio = () => {
    if (!hasInteracted) {
      setHasInteracted(true);
    }
    museumAudio.unlockFromInteraction();
  };

  const handlePlaySfx = (kind: SfxKind) => {
    unlockAudio();
    museumAudio.playSfx(kind);
  };

  const handleNarrate = (text: string, cues?: NarrationCue[]) => {
    museumAudio.narrate(text, cues);
  };

  const handleTogglePauseNarration = () => {
    unlockAudio();
    if (narrationStatus === 'paused') {
      museumAudio.resumeNarration();
    } else {
      museumAudio.pauseNarration();
    }
  };

  const handleNavigate = (view: MuseumView) => {
    unlockAudio();
    museumAudio.playSfx('click');

    if (view === 'hall') {
      if (!progress.enteredMuseum) {
        const updated = { ...progress, enteredMuseum: true };
        setProgress(updated);
        saveVisitorProgress(updated);
      }
      museumAudio.narrate(
        'Welcome to the Exhibition Hall. Five installations surround you in sequence. Enter the spotlighted wing to begin.'
      );
    } else if (view === 'better-way') {
      museumAudio.narrate(
        "After everything you've seen, one thing becomes clear. Understanding crypto matters. Knowing what to look out for matters. But getting started shouldn't have to feel like solving a puzzle. Meet MoonPay. MoonPay is a financial technology company that builds payment infrastructure for crypto. It gives people ways to buy, sell and swap digital assets using familiar payment methods, while also powering crypto experiences inside supported wallets, apps and websites. Think of it as a bridge between the money you already use and the digital assets you want to access. The exact services, payment options, and steps depend on your location, eligibility, and the experience you choose.",
        [
          { id: 'bw-puzzle', phrase: 'solving a puzzle', fallbackRatio: 0 },
          { id: 'bw-meet', phrase: 'Meet MoonPay', fallbackRatio: 0.24 },
          { id: 'bw-infra', phrase: 'payment infrastructure for crypto', fallbackRatio: 0.42 },
          { id: 'bw-bridge', phrase: 'bridge between the money', fallbackRatio: 0.72 },
        ]
      );
    } else if (view === 'report') {
      setCelebrateOnReport(false);
      museumAudio.stopNarration();
    } else {
      museumAudio.stopNarration();
    }

    setCurrentView(view);
  };

  const handleBeginPortal = () => {
    unlockAudio();
    museumAudio.playSfx('discover');
  };

  const handleEnterExhibition = () => {
    unlockAudio();
    if (!progress.enteredMuseum) {
      museumAudio.playSfx('riser');
    }

    const updated: VisitorProgress = {
      ...progress,
      enteredMuseum: true,
    };
    setProgress(updated);
    saveVisitorProgress(updated);
    setCurrentView('hall');
    museumAudio.narrate(
      'Welcome to The Museum of Crypto Mistakes. Five fictional installations trace common errors from first click to lasting lesson.'
    );
  };

  const handleContinueGuidedTour = () => {
    unlockAudio();
    museumAudio.playSfx('click');

    const nextPending = getNextPendingExhibitId(progress);
    if (!progress.enteredMuseum) {
      handleEnterExhibition();
      return;
    }
    if (nextPending) {
      handleSelectExhibit(nextPending);
    } else if (!progress.betterWay?.completed) {
      handleNavigate('better-way');
    } else {
      setCelebrateOnReport(false);
      setCurrentView('report');
    }
  };

  const handleSelectExhibit = (id: ExhibitId) => {
    unlockAudio();
    museumAudio.playSfx('click');
    const target = EXHIBIT_MAP[id];
    setActiveExhibitId(id);
    setCurrentView('exhibit');
    museumAudio.narrate(target.openingNarration, target.openingCues);
  };

  const handleCompleteExhibit = (record: ExhibitAttemptRecord) => {
    setProgress((prev) => recordExhibitCompletion(prev, record));
  };

  const handleCompleteBetterWay = (record: BetterWayRecord) => {
    setProgress((prev) => recordBetterWayCompletion(prev, record));
  };

  const handleEnterAchievement = () => {
    unlockAudio();
    setCelebrateOnReport(true);
    setCurrentView('report');
  };

  const handleReplayExhibit = () => {
    unlockAudio();
    museumAudio.playSfx('click');
    setProgress((prev) => {
      const nextAttempts = { ...prev.attempts };
      delete nextAttempts[activeExhibitId];
      const next = { ...prev, attempts: nextAttempts, activeExhibitId };
      saveVisitorProgress(next);
      return next;
    });
    setReplayNonce((n) => n + 1);
    const target = EXHIBIT_MAP[activeExhibitId];
    museumAudio.narrate(target.openingNarration, target.openingCues);
  };

  const handleUpdateName = (visitorName: string) => {
    setProgress((prev) => {
      const next = { ...prev, visitorName };
      saveVisitorProgress(next);
      return next;
    });
  };

  const handleResetTour = () => {
    unlockAudio();
    museumAudio.playSfx('click');
    const fresh = clearVisitorProgress(progress.audio);
    setProgress(fresh);
    setActiveExhibitId('exhibit-001');
    setReplayNonce((n) => n + 1);
    setCelebrateOnReport(false);
    setCurrentView('hall');
    museumAudio.narrate(
      'Starting a fresh tour through all five museum installations.'
    );
  };

  const handleToggleSound = () => {
    unlockAudio();
    setProgress((prev) => {
      const next: VisitorProgress = {
        ...prev,
        audio: {
          ...prev.audio,
          soundEnabled: !prev.audio.soundEnabled,
        },
      };
      saveVisitorProgress(next);
      return next;
    });
  };

  const handleToggleNarration = () => {
    unlockAudio();
    setProgress((prev) => {
      const nextEnabled = !prev.audio.narrationEnabled;
      const next: VisitorProgress = {
        ...prev,
        audio: {
          ...prev.audio,
          narrationEnabled: nextEnabled,
        },
      };
      saveVisitorProgress(next);
      if (!nextEnabled) {
        museumAudio.stopNarration();
      }
      return next;
    });
  };

  const handleToggleCaptions = () => {
    unlockAudio();
    setProgress((prev) => {
      const next: VisitorProgress = {
        ...prev,
        audio: {
          ...prev.audio,
          captionsEnabled: !prev.audio.captionsEnabled,
        },
      };
      saveVisitorProgress(next);
      return next;
    });
  };

  const activeExhibit = EXHIBIT_MAP[activeExhibitId];
  const savedAttempt = progress.attempts[activeExhibitId];

  const renderExhibitRoom = () => {
    const key = `${activeExhibitId}-${replayNonce}`;
    switch (activeExhibitId) {
      case 'exhibit-001':
        return (
          <Exhibit001Typo
            key={key}
            savedAttempt={savedAttempt}
            onComplete={handleCompleteExhibit}
            onPlaySfx={handlePlaySfx}
            onNarrate={handleNarrate}
          />
        );
      case 'exhibit-002':
        return (
          <Exhibit002Airdrop
            key={key}
            savedAttempt={savedAttempt}
            onComplete={handleCompleteExhibit}
            onPlaySfx={handlePlaySfx}
            onNarrate={handleNarrate}
          />
        );
      case 'exhibit-003':
        return (
          <Exhibit003Approval
            key={key}
            savedAttempt={savedAttempt}
            onComplete={handleCompleteExhibit}
            onPlaySfx={handlePlaySfx}
            onNarrate={handleNarrate}
          />
        );
      case 'exhibit-004':
        return (
          <Exhibit004Phantom
            key={key}
            savedAttempt={savedAttempt}
            onComplete={handleCompleteExhibit}
            onPlaySfx={handlePlaySfx}
            onNarrate={handleNarrate}
          />
        );
      case 'exhibit-005':
        return (
          <Exhibit005FirstStep
            key={key}
            savedAttempt={savedAttempt}
            onComplete={handleCompleteExhibit}
            onPlaySfx={handlePlaySfx}
            onNarrate={handleNarrate}
          />
        );
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#0D0D10] text-[#F5F3F8]">
      <MuseumHeader
        currentView={currentView}
        progress={progress}
        onNavigate={handleNavigate}
        onContinueGuidedTour={handleContinueGuidedTour}
      />

      <MuseumAudioBar
        audio={progress.audio}
        captionText={captionText}
        hasInteracted={hasInteracted}
        narrationStatus={narrationStatus}
        onToggleSound={handleToggleSound}
        onToggleNarration={handleToggleNarration}
        onToggleCaptions={handleToggleCaptions}
        onTogglePauseNarration={handleTogglePauseNarration}
      />

      <div className="flex flex-1 flex-col">
        {currentView === 'entrance' && (
          <MuseumEntrance
            progress={progress}
            onBeginPortal={handleBeginPortal}
            onEnterExhibition={handleEnterExhibition}
            onStartOver={handleResetTour}
          />
        )}

        {currentView === 'hall' && (
          <ExhibitionHall
            progress={progress}
            onSelectExhibit={handleSelectExhibit}
            onNavigate={handleNavigate}
            onResetTour={handleResetTour}
          />
        )}

        {currentView === 'exhibit' && (
          <ExhibitShell
            exhibit={activeExhibit}
            savedAttempt={savedAttempt}
            onBackToHall={() => handleNavigate('hall')}
            onSelectExhibit={handleSelectExhibit}
            onGoToBetterWay={() => handleNavigate('better-way')}
            onReplayExhibit={handleReplayExhibit}
            showLessonPanel={Boolean(savedAttempt?.completed)}
          >
            {renderExhibitRoom()}
          </ExhibitShell>
        )}

        {currentView === 'better-way' && (
          <BetterWayForward
            savedRecord={progress.betterWay}
            onComplete={handleCompleteBetterWay}
            onEnterAchievement={handleEnterAchievement}
            onBackToHall={() => handleNavigate('hall')}
            onPlaySfx={handlePlaySfx}
            onNarrate={handleNarrate}
          />
        )}

        {currentView === 'notes' && <CuratorsNotes onNavigate={handleNavigate} />}

        {currentView === 'report' && (
          <VisitorReport
            progress={progress}
            startInCelebration={celebrateOnReport}
            onUpdateName={handleUpdateName}
            onSelectExhibit={handleSelectExhibit}
            onNavigate={handleNavigate}
            onResetTour={handleResetTour}
            onPlaySfx={handlePlaySfx}
            onNarrate={handleNarrate}
          />
        )}
      </div>

      <footer className="border-t border-white/10 bg-[#0D0D10] px-5 py-5 sm:px-8 md:[@media(min-height:560px)]:pr-80">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 text-[13px] text-[#A6A1B2] sm:flex-row sm:items-center">
          <p>
            The Museum of Crypto Mistakes · Fictional educational exhibition grounded in
            Ethereum, MetaMask, and MoonPay documentation.
          </p>
          <div className="flex flex-wrap items-center gap-6 shrink-0">
            <button
              type="button"
              onClick={() => handleNavigate('notes')}
              className="transition-colors hover:text-[#D8C8FF]"
            >
              Curator Notes and Sources
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('better-way')}
              className="transition-colors hover:text-[#D8C8FF]"
            >
              A Better Way Forward
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('report')}
              className="transition-colors hover:text-[#D8C8FF]"
            >
              Collectible Card
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
