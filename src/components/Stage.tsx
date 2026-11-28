import { useEffect, useRef, type ReactNode } from 'react';
import { ArrowLeft, Flame, Star as StarIcon, Volume2, VolumeX } from 'lucide-react';
import type { LocationItem } from '../data/types';
import { KIND_LABEL } from '../data/worksheet.groningen';
import type { Award } from '../lib/round';
import { useGame } from '../state/GameContext';
import { KindIcon } from './MapSymbols';
import { Mascot } from './Mascot';
import { ProgressDots } from './ui';

export function Stage({ map, panel }: { map: ReactNode; panel: ReactNode }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col lg:flex-row lg:gap-3 lg:p-3">
      <div className="relative min-h-0 flex-1 px-2 pt-2 lg:p-0">{map}</div>
      <div className="flex min-h-[16.5rem] shrink-0 flex-col lg:min-h-0 lg:w-[400px] lg:justify-center">{panel}</div>
    </div>
  );
}

export const mapFrame = 'h-full w-full rounded-2xl bg-[radial-gradient(circle_at_50%_40%,#1f4a85,#0f2c57_70%)] ring-2 ring-white/10';

export function SoundToggle() {
  const { sound, toggleSound } = useGame();
  return (
    <button type="button" onClick={toggleSound} className="grid h-11 w-11 place-items-center rounded-full bg-white/12 text-white" aria-label={sound ? 'Geluid uitzetten' : 'Geluid aanzetten'} aria-pressed={sound}>
      {sound ? <Volume2 size={22} strokeWidth={2.6} /> : <VolumeX size={22} strokeWidth={2.6} />}
    </button>
  );
}

export function BackButton({ onClick, label = 'Terug' }: { onClick: () => void; label?: string }) {
  return (
    <button type="button" onClick={onClick} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/12 text-white" aria-label={label}>
      <ArrowLeft size={24} strokeWidth={3} />
    </button>
  );
}

interface HeaderProps {
  title: string;
  onBack: () => void;
  sub?: string;
  progress?: { done: number; total: number };
  xp?: number;
  streak?: number;
}

export function MissionHeader({ title, onBack, sub, progress, xp, streak }: HeaderProps) {
  return (
    <header className="shrink-0 px-3 pt-[max(0.5rem,env(safe-area-inset-top))] pb-1 text-white">
      <div className="flex items-center gap-3">
        <BackButton onClick={onBack} label="Terug naar de missies" />
        <div className="min-w-0 flex-1">
          <h1 className="font-display truncate text-lg leading-tight font-bold">{title}</h1>
          {sub && <p className="truncate text-xs font-bold text-white/70">{sub}</p>}
        </div>
        <SoundToggle />
      </div>
      {(progress || xp !== undefined) && (
        <div className="mt-2 flex items-center gap-2">
          <div className="min-w-0 flex-1">{progress && <ProgressDots done={progress.done} total={progress.total} />}</div>
          {streak !== undefined && streak >= 2 && (
            <span className="chip animate-pop !bg-coral !py-0 !text-night" key={streak}>
              <Flame size={16} strokeWidth={3} aria-hidden="true" /> x{streak}
            </span>
          )}
          {xp !== undefined && (
            <span className="chip !bg-sun !py-0 !text-night" aria-label={`${xp} XP deze ronde`}>
              <StarIcon size={15} strokeWidth={3} aria-hidden="true" /> {xp} XP
            </span>
          )}
        </div>
      )}
    </header>
  );
}

export function KindChip({ loc }: { loc: LocationItem }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-night/8 py-0.5 pr-3 pl-1.5 text-sm font-extrabold text-night/80">
      <KindIcon kind={loc.kind} size={22} />
      {KIND_LABEL[loc.kind]}
    </span>
  );
}

export function PanelBox({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`panel animate-rise grow p-4 pb-[max(1rem,env(safe-area-inset-bottom))] lg:grow-0 lg:rounded-[1.6rem] ${className}`}>{children}</section>;
}

const CHEERS = ['YES! Goed gevonden!', 'Top gedaan!', 'Geweldig!', 'Raak!', 'Wat een ontdekker!', 'Superslim!'];
const WRITE_CHEERS = ['YES! Goed geschreven!', 'Spelling top!', 'Precies goed!', 'Super!'];

export interface FeedbackProps {
  correct: boolean;
  firstTry: boolean;
  award: Award;
  loc: LocationItem;
  index: number;
  kind: 'find' | 'write' | 'other';
  isRetry: boolean;
  last: boolean;
  onNext: () => void;
}

/** Onderaan na elk antwoord: wat was goed, hoeveel XP, en wat is het juiste antwoord als het fout was. */
export function FeedbackPanel({ correct, firstTry, award, loc, index, kind, isRetry, last, onNext }: FeedbackProps) {
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    btn.current?.focus({ preventScroll: true });
  }, []);
  const cheers = kind === 'write' ? WRITE_CHEERS : CHEERS;
  const total = award.base + award.bonus;
  return (
    <PanelBox className={correct ? '!bg-[#d9f7e8]' : '!bg-[#ffe1d9]'}>
      <div className="flex items-start gap-3" role="status">
        <Mascot mood={correct ? 'cheer' : 'oops'} size={72} className={correct ? 'animate-float shrink-0' : 'shrink-0'} />
        <div className="min-w-0 flex-1">
          {correct ? (
            <>
              <p className="font-display text-2xl leading-tight font-bold">{cheers[index % cheers.length]}</p>
              <p className="mt-0.5 text-base font-extrabold text-[#0d6b45]">
                Je hebt {total} XP verdiend!
                {award.bonus > 0 && <span className="ml-1 inline-block rounded-full bg-coral px-2 py-0.5 text-sm whitespace-nowrap text-night">combo +{award.bonus}</span>}
              </p>
              {!firstTry && !isRetry && <p className="text-sm font-bold text-night/70">Na een tweede poging: halve punten. Volgende keer in één keer!</p>}
              {isRetry && <p className="text-sm font-bold text-night/70">Deze kwam terug, mooi dat je hem nu weet!</p>}
              <p className="mt-1 text-sm font-bold text-night/75">
                <strong>{loc.name}</strong>: {loc.where}
              </p>
            </>
          ) : (
            <>
              <p className="font-display text-2xl leading-tight font-bold">Dat was lastig!</p>
              <p className="mt-0.5 text-base font-extrabold">
                Het juiste antwoord is <span className="rounded-md bg-white px-1.5 py-0.5">{loc.name}</span> (nummer {loc.nr}).
              </p>
              <p className="mt-1 text-sm font-bold text-night/75">{loc.where} {loc.fact}</p>
              {!isRetry && <p className="mt-1 text-sm font-extrabold text-[#a0361b]">Deze komt straks nog een keer terug.</p>}
            </>
          )}
        </div>
      </div>
      <button ref={btn} type="button" onClick={onNext} className={`btn btn-big mt-3 w-full ${correct ? 'btn-jade' : 'btn-coral'}`}>
        {last ? 'Klaar!' : 'Volgende'}
      </button>
    </PanelBox>
  );
}
