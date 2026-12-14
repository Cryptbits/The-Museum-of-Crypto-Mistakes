import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { MuseumView, VisitorProgress } from '../types/museum';
import { buildVisitorReport } from '../utils/museumLogic';

interface MuseumHeaderProps {
  currentView: MuseumView;
  progress: VisitorProgress;
  onNavigate: (view: MuseumView) => void;
  onContinueGuidedTour: () => void;
}

export function MuseumHeader({
  currentView,
  progress,
  onNavigate,
  onContinueGuidedTour,
}: MuseumHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const report = buildVisitorReport(progress);

  const navItems: { id: MuseumView; label: string }[] = [
    { id: 'entrance', label: 'Entrance' },
    { id: 'hall', label: 'Exhibition Hall' },
    { id: 'better-way', label: 'A Better Way' },
    { id: 'report', label: 'Visitor Card' },
  ];

  const handleNav = (view: MuseumView) => {
    setMobileMenuOpen(false);
    onNavigate(view);
  };

  const primaryLabel = report.exhibitionCompleted
    ? 'View Card'
    : report.completedCount > 0 || progress.enteredMuseum
    ? 'Continue Tour'
    : 'Enter Exhibition';

  const handlePrimaryClick = () => {
    setMobileMenuOpen(false);
    if (report.exhibitionCompleted) {
      onNavigate('report');
    } else {
      onContinueGuidedTour();
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0D0D10]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5 sm:gap-6 sm:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('entrance')}
          className="font-display text-left text-lg font-semibold tracking-tight text-[#F5F3F8] transition-colors hover:text-[#D8C8FF] sm:text-[1.35rem] whitespace-nowrap shrink-0"
        >
          The Museum of Crypto Mistakes
        </button>

        {/* Zone 2: Concise single-line Navigation Links */}
        <nav
          aria-label="Primary Museum Navigation"
          className="hidden lg:flex items-center gap-8 text-sm text-[#B8B3C4]"
        >
          {navItems.map((item) => {
            const isActive =
              currentView === item.id ||
              (currentView === 'exhibit' && item.id === 'hall');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[#F5F3F8] font-medium'
                    : 'hover:text-[#D8C8FF]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[15px] h-0.5 bg-[#7D00FF]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handlePrimaryClick}
            className="hidden sm:inline-flex items-center justify-center bg-[#7D00FF] px-5 py-2.5 text-xs font-semibold tracking-wider text-white transition-colors hover:bg-[#9326FF] whitespace-nowrap shrink-0"
          >
            {primaryLabel}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center border border-white/15 text-[#F5F3F8] lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Museum Navigation"
          className="border-t border-white/10 bg-[#141419] px-4 py-4 lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive =
                currentView === item.id ||
                (currentView === 'exhibit' && item.id === 'hall');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex min-h-[44px] items-center justify-between px-3 py-2 text-left text-sm transition-colors ${
                    isActive
                      ? 'bg-[#7D00FF]/20 font-medium text-[#D8C8FF]'
                      : 'text-[#F5F3F8] hover:bg-white/5'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'hall' && (
                    <span className="font-mono-tabular text-xs text-[#D8C8FF]">
                      {report.completedCount}/{report.totalExhibits}
                    </span>
                  )}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleNav('notes')}
              className={`flex min-h-[44px] items-center px-3 py-2 text-left text-sm ${
                currentView === 'notes'
                  ? 'bg-[#7D00FF]/20 font-medium text-[#D8C8FF]'
                  : 'text-[#B8B3C4] hover:text-[#F5F3F8]'
              }`}
            >
              Curator Notes and Sources
            </button>
            <div className="mt-2 border-t border-white/10 pt-3 sm:hidden">
              <button
                type="button"
                onClick={handlePrimaryClick}
                className="flex min-h-[44px] w-full items-center justify-center bg-[#7D00FF] px-4 py-2.5 text-xs font-semibold tracking-wide text-white transition-colors hover:bg-[#9326FF]"
              >
                {primaryLabel}
              </button>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
