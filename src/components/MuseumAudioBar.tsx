import { useEffect, useRef, useState } from 'react';
import {
  Captions,
  ChevronUp,
  Mic,
  MicOff,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AudioPreferences, NarrationStatus } from '../types/museum';

interface MuseumAudioBarProps {
  audio: AudioPreferences;
  captionText: string;
  hasInteracted: boolean;
  narrationStatus: NarrationStatus;
  onToggleSound: () => void;
  onToggleNarration: () => void;
  onToggleCaptions: () => void;
  onTogglePauseNarration: () => void;
}

export function MuseumAudioBar({
  audio,
  captionText,
  hasInteracted,
  narrationStatus,
  onToggleSound,
  onToggleNarration,
  onToggleCaptions,
  onTogglePauseNarration,
}: MuseumAudioBarProps) {
  const [lingerActive, setLingerActive] = useState(false);
  const [manuallyMinimized, setManuallyMinimized] = useState(false);
  const prevStatusRef = useRef<NarrationStatus>('idle');
  const lingerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (narrationStatus === 'speaking') {
      if (lingerTimerRef.current) {
        clearTimeout(lingerTimerRef.current);
        lingerTimerRef.current = null;
      }
      if (prevStatusRef.current === 'idle') {
        setManuallyMinimized(false);
      }
      setLingerActive(true);
    } else if (narrationStatus === 'paused') {
      if (lingerTimerRef.current) {
        clearTimeout(lingerTimerRef.current);
        lingerTimerRef.current = null;
      }
      setLingerActive(true);
    } else if (prevStatusRef.current !== 'idle' && captionText.length > 0) {
      if (lingerTimerRef.current) {
        clearTimeout(lingerTimerRef.current);
      }
      setLingerActive(true);
      lingerTimerRef.current = setTimeout(() => {
        setLingerActive(false);
        lingerTimerRef.current = null;
      }, 2200);
    }

    prevStatusRef.current = narrationStatus;
  }, [narrationStatus, captionText]);

  useEffect(() => {
    if (!audio.narrationEnabled || !audio.captionsEnabled) {
      if (lingerTimerRef.current) {
        clearTimeout(lingerTimerRef.current);
        lingerTimerRef.current = null;
      }
      setLingerActive(false);
    }
  }, [audio.narrationEnabled, audio.captionsEnabled]);

  useEffect(() => {
    return () => {
      if (lingerTimerRef.current) {
        clearTimeout(lingerTimerRef.current);
      }
    };
  }, []);

  const hasCaption =
    hasInteracted && audio.narrationEnabled && audio.captionsEnabled && captionText.length > 0;
  const isActivelyNarrating =
    hasCaption &&
    (narrationStatus === 'speaking' || narrationStatus === 'paused' || lingerActive);
  const showFullNarrationPanel = isActivelyNarrating && !manuallyMinimized;

  const canPauseOrResume =
    hasInteracted && audio.narrationEnabled && narrationStatus !== 'idle';

  return (
    <aside aria-label="Exhibition audio and narration controls">
      {/* Mobile & Landscape Phone (< md or height < 560px): Inline contextual drawer below header (non-sticky so never covers buttons) */}
      <div className="border-b border-white/10 bg-[#111116] md:[@media(min-height:560px)]:hidden">
        <div
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
            showFullNarrationPanel ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="overflow-hidden">
            <div className="flex h-[40px] w-full items-center border-b border-white/10 px-4">
              {hasCaption && (
                <p
                  role="status"
                  aria-live="polite"
                  className="text-xs leading-relaxed text-[#D8C8FF]"
                >
                  {captionText}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-1.5">
          <span className="text-xs text-[#B8B3C4]">
            {showFullNarrationPanel
              ? narrationStatus === 'paused'
                ? 'Narration paused'
                : 'Narration active'
              : hasInteracted && audio.narrationEnabled
              ? 'Audio controls'
              : 'Audio ready'}
          </span>

          <div className="inline-flex flex-wrap items-center gap-1.5">
            {canPauseOrResume && (
              <button
                type="button"
                onClick={onTogglePauseNarration}
                aria-label={narrationStatus === 'paused' ? 'Resume narration' : 'Pause narration'}
                className="inline-flex min-h-[38px] items-center gap-1 border border-[#D8C8FF]/40 bg-[#141419] px-2.5 py-1 text-xs font-medium text-[#D8C8FF]"
              >
                {narrationStatus === 'paused' ? (
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{narrationStatus === 'paused' ? 'Resume' : 'Pause'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={audio.soundEnabled}
              aria-label={audio.soundEnabled ? 'Mute soundscape' : 'Enable soundscape'}
              className={`inline-flex min-h-[38px] items-center gap-1 border px-2.5 py-1 text-xs font-medium transition-colors ${
                audio.soundEnabled
                  ? 'border-[#7D00FF]/60 bg-[#7D00FF]/20 text-[#D8C8FF]'
                  : 'border-white/15 bg-[#141419] text-[#B8B3C4]'
              }`}
            >
              {audio.soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>Sound {audio.soundEnabled ? 'On' : 'Off'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleNarration}
              aria-pressed={audio.narrationEnabled}
              aria-label={audio.narrationEnabled ? 'Turn narration off' : 'Turn narration on'}
              className={`inline-flex min-h-[38px] items-center gap-1 border px-2.5 py-1 text-xs font-medium transition-colors ${
                audio.narrationEnabled
                  ? 'border-[#7D00FF]/60 bg-[#7D00FF]/20 text-[#D8C8FF]'
                  : 'border-white/15 bg-[#141419] text-[#B8B3C4]'
              }`}
            >
              {audio.narrationEnabled ? (
                <Mic className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>Narration {audio.narrationEnabled ? 'On' : 'Off'}</span>
            </button>

            {audio.narrationEnabled && (
              <button
                type="button"
                onClick={onToggleCaptions}
                aria-pressed={audio.captionsEnabled}
                aria-label={
                  audio.captionsEnabled ? 'Hide narration captions' : 'Show narration captions'
                }
                className={`inline-flex min-h-[38px] items-center justify-center border px-2 py-1 text-xs ${
                  audio.captionsEnabled
                    ? 'border-white/25 bg-[#141419] text-[#F5F3F8]'
                    : 'border-white/10 bg-[#141419] text-[#B8B3C4]'
                }`}
              >
                <Captions className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Desktop Landscape (>= md and >= 560px tall): Contextual Narration Panel directly below header — 0px when idle, smoothly opens when active without overlapping any content */}
      <div
        aria-hidden={!showFullNarrationPanel}
        className={`hidden md:[@media(min-height:560px)]:grid bg-[#111116] transition-[grid-template-rows,opacity,border-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          showFullNarrationPanel
            ? 'grid-rows-[1fr] border-b border-white/10 opacity-100'
            : 'grid-rows-[0fr] border-b border-transparent opacity-0 pointer-events-none'
        }`}
      >
        <div className="overflow-hidden">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-1.5 sm:px-8">
            <div className="flex h-[40px] w-full min-w-0 flex-1 items-center overflow-hidden">
              {hasCaption ? (
                <p
                  role="status"
                  aria-live="polite"
                  className="text-xs leading-relaxed text-[#D8C8FF]"
                >
                  {captionText}
                </p>
              ) : (
                <p className="text-xs leading-relaxed text-[#B8B3C4]">
                  Exhibition narration active
                </p>
              )}
            </div>

            <div className="inline-flex shrink-0 items-center gap-1.5">
              {canPauseOrResume && (
                <button
                  type="button"
                  tabIndex={showFullNarrationPanel ? 0 : -1}
                  onClick={onTogglePauseNarration}
                  aria-label={narrationStatus === 'paused' ? 'Resume narration' : 'Pause narration'}
                  className="inline-flex min-h-[34px] items-center gap-1.5 border border-[#D8C8FF]/40 bg-[#141419] px-3 py-1 text-xs font-medium text-[#D8C8FF] transition-colors hover:border-[#D8C8FF] hover:text-white whitespace-nowrap shrink-0"
                >
                  {narrationStatus === 'paused' ? (
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{narrationStatus === 'paused' ? 'Resume' : 'Pause'}</span>
                </button>
              )}

              <button
                type="button"
                tabIndex={showFullNarrationPanel ? 0 : -1}
                onClick={onToggleSound}
                aria-pressed={audio.soundEnabled}
                aria-label={audio.soundEnabled ? 'Mute soundscape' : 'Enable soundscape'}
                className={`inline-flex min-h-[34px] items-center gap-1.5 border px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  audio.soundEnabled
                    ? 'border-[#7D00FF]/60 bg-[#7D00FF]/20 text-[#D8C8FF]'
                    : 'border-white/15 bg-[#141419] text-[#B8B3C4] hover:text-[#F5F3F8]'
                }`}
              >
                {audio.soundEnabled ? (
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>Sound {audio.soundEnabled ? 'On' : 'Off'}</span>
              </button>

              <button
                type="button"
                tabIndex={showFullNarrationPanel ? 0 : -1}
                onClick={onToggleNarration}
                aria-pressed={audio.narrationEnabled}
                aria-label={audio.narrationEnabled ? 'Turn narration off' : 'Turn narration on'}
                className={`inline-flex min-h-[34px] items-center gap-1.5 border px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  audio.narrationEnabled
                    ? 'border-[#7D00FF]/60 bg-[#7D00FF]/20 text-[#D8C8FF]'
                    : 'border-white/15 bg-[#141419] text-[#B8B3C4] hover:text-[#F5F3F8]'
                }`}
              >
                {audio.narrationEnabled ? (
                  <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>Narration {audio.narrationEnabled ? 'On' : 'Off'}</span>
              </button>

              {audio.narrationEnabled && (
                <button
                  type="button"
                  tabIndex={showFullNarrationPanel ? 0 : -1}
                  onClick={onToggleCaptions}
                  aria-pressed={audio.captionsEnabled}
                  aria-label={
                    audio.captionsEnabled ? 'Hide narration captions' : 'Show narration captions'
                  }
                  className={`inline-flex min-h-[34px] items-center justify-center border px-2.5 py-1 text-xs transition-colors whitespace-nowrap shrink-0 ${
                    audio.captionsEnabled
                      ? 'border-white/25 bg-[#141419] text-[#F5F3F8]'
                      : 'border-white/10 bg-[#141419] text-[#B8B3C4] hover:text-[#F5F3F8]'
                  }`}
                >
                  <Captions className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}

              <button
                type="button"
                tabIndex={showFullNarrationPanel ? 0 : -1}
                onClick={() => setManuallyMinimized(true)}
                aria-label="Minimize narration bar"
                title="Minimize narration bar"
                className="inline-flex min-h-[34px] items-center justify-center border border-white/15 bg-[#141419] px-2 text-[#B8B3C4] transition-colors hover:border-[#D8C8FF]/40 hover:text-[#F5F3F8]"
              >
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Desktop Unobtrusive Idle Controls Dock (tucked into footer right safe zone when narration bar is collapsed) */}
      <div
        className={`hidden md:[@media(min-height:560px)]:flex fixed bottom-2.5 right-5 z-30 items-center gap-1 border border-white/15 bg-[#111116]/90 p-1 backdrop-blur-md transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          !showFullNarrationPanel
            ? 'translate-y-0 opacity-100 pointer-events-auto'
            : 'translate-y-3 opacity-0 pointer-events-none'
        }`}
      >
        {isActivelyNarrating && manuallyMinimized && (
          <button
            type="button"
            tabIndex={!showFullNarrationPanel ? 0 : -1}
            onClick={() => setManuallyMinimized(false)}
            aria-label="Show narration captions bar"
            className="inline-flex h-8 items-center gap-1.5 border border-[#D8C8FF]/35 bg-[#141419] px-2.5 text-xs font-medium text-[#D8C8FF] transition-colors hover:border-[#D8C8FF] hover:text-white"
          >
            <Captions className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Show Narration</span>
          </button>
        )}

        {canPauseOrResume && (
          <button
            type="button"
            tabIndex={!showFullNarrationPanel ? 0 : -1}
            onClick={onTogglePauseNarration}
            aria-label={narrationStatus === 'paused' ? 'Resume narration' : 'Pause narration'}
            className="inline-flex h-8 items-center gap-1 border border-[#D8C8FF]/35 bg-[#141419] px-2.5 text-xs font-medium text-[#D8C8FF] transition-colors hover:border-[#D8C8FF]"
          >
            {narrationStatus === 'paused' ? (
              <Play className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Pause className="h-3 w-3" aria-hidden="true" />
            )}
            <span>{narrationStatus === 'paused' ? 'Resume' : 'Pause'}</span>
          </button>
        )}

        <button
          type="button"
          tabIndex={!showFullNarrationPanel ? 0 : -1}
          onClick={onToggleSound}
          aria-pressed={audio.soundEnabled}
          aria-label={audio.soundEnabled ? 'Mute soundscape' : 'Enable soundscape'}
          className={`inline-flex h-8 items-center gap-1.5 border px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
            audio.soundEnabled
              ? 'border-[#7D00FF]/55 bg-[#7D00FF]/20 text-[#D8C8FF]'
              : 'border-white/10 bg-[#141419] text-[#B8B3C4] hover:text-[#F5F3F8]'
          }`}
        >
          {audio.soundEnabled ? (
            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>Sound</span>
        </button>

        <button
          type="button"
          tabIndex={!showFullNarrationPanel ? 0 : -1}
          onClick={onToggleNarration}
          aria-pressed={audio.narrationEnabled}
          aria-label={audio.narrationEnabled ? 'Turn narration off' : 'Turn narration on'}
          className={`inline-flex h-8 items-center gap-1.5 border px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
            audio.narrationEnabled
              ? 'border-[#7D00FF]/55 bg-[#7D00FF]/20 text-[#D8C8FF]'
              : 'border-white/10 bg-[#141419] text-[#B8B3C4] hover:text-[#F5F3F8]'
          }`}
        >
          {audio.narrationEnabled ? (
            <Mic className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>Narration</span>
        </button>

        {audio.narrationEnabled && (
          <button
            type="button"
            tabIndex={!showFullNarrationPanel ? 0 : -1}
            onClick={onToggleCaptions}
            aria-pressed={audio.captionsEnabled}
            aria-label={
              audio.captionsEnabled ? 'Hide narration captions' : 'Show narration captions'
            }
            className={`inline-flex h-8 items-center justify-center border px-2 text-xs transition-colors ${
              audio.captionsEnabled
                ? 'border-white/25 bg-[#141419] text-[#F5F3F8]'
                : 'border-white/10 bg-[#141419] text-[#B8B3C4] hover:text-[#F5F3F8]'
            }`}
          >
            <Captions className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </aside>
  );
}
