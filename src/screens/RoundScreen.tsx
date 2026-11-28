import { useRef, useState } from 'react';
import { MissionHeader } from '../components/Stage';
import { LOC_BY_ID } from '../data/worksheet.groningen';
import { MISSION_BY_ID } from '../data/missions';
import { toPractice } from '../lib/mastery';
import {
  buildChallenge, buildFindRound, buildTraining, buildWriteRound, challengePartOf, CHALLENGE_PARTS, type Q,
} from '../lib/questions';
import { advance, createRound, currentQuestion, isFinished, resolve, type RoundState } from '../lib/round';
import { XP_CHALLENGE, XP_CORRECT, starsForChallenge, starsForRound } from '../lib/scoring';
import { ALL_IDS } from '../data/worksheet.groningen';
import { useGame } from '../state/GameContext';
import { useNav } from '../state/nav';
import { Results, type Summary } from './Results';
import { CategoryView, ChoiceView, DragOneView, FindView, NumberView, WriteView, type Resolved, type ResultInfo, type ViewProps } from './QuestionViews';

export type RoundKind = 2 | 3 | 5 | 'training';

const VIEWS: Record<Q['payload']['kind'], (p: ViewProps) => React.ReactNode> = {
  find: FindView,
  write: WriteView,
  choice: ChoiceView,
  category: CategoryView,
  number: NumberView,
  drag: DragOneView,
};

function build(kind: RoundKind, stats: ReturnType<typeof useGame>['save']['stats']): Q[] {
  const rng = Math.random;
  if (kind === 2) return buildFindRound(stats, rng);
  if (kind === 3) return buildWriteRound(stats, rng);
  if (kind === 5) return buildChallenge(stats, rng);
  return buildTraining(stats, rng, toPractice(stats, ALL_IDS).slice(0, 6));
}

const TITLES: Record<string, string> = { 2: 'Vind de locatie', 3: 'Wat hoort bij welk nummer?', 5: 'De Grote Groningen Challenge', training: 'Extra oefenen' };

/** Eén ronde met vragen voor missie 2, 3, 5 of extra oefenen. */
export function RoundScreen({ kind }: { kind: RoundKind }) {
  const game = useGame();
  const nav = useNav();
  const startedAt = useRef(Date.now());
  const [run, setRun] = useState(0);
  const [round, setRound] = useState<RoundState<Q['payload']>>(() => createRound(build(kind, game.save.stats)));
  const [result, setResult] = useState<ResultInfo | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);
  const challenge = kind === 5;
  const xpBase = challenge ? XP_CHALLENGE : XP_CORRECT;

  const restart = () => {
    startedAt.current = Date.now();
    setRound(createRound(build(kind, game.save.stats)));
    setResult(null);
    setSummary(null);
    setRun((n) => n + 1);
  };

  const q = currentQuestion(round);

  const onResolve = (res: Resolved) => {
    if (!q || result) return;
    const out = resolve(round, res, xpBase);
    game.answer({ locId: q.locId, correct: res.correct, firstTry: res.correct && res.firstTry && !q.isRetry, xp: out.award.base + out.award.bonus, streak: out.award.streak });
    setRound(out.round);
    setResult({ ...res, firstTry: res.firstTry && !q.isRetry, award: out.award });
  };

  const onNext = () => {
    const next = advance(round);
    setResult(null);
    setRound(next);
    if (!isFinished(next)) return;
    const stars = challenge ? starsForChallenge(next.firstTryCorrect, next.total) : starsForRound(next.firstTryCorrect, next.total);
    if (kind !== 'training') game.finishRound({ mission: kind, xp: next.xp, correct: next.firstTryCorrect, total: next.total, stars });
    setSummary({
      title: kind === 'training' ? 'Goed geoefend!' : stars === 3 ? 'Drie sterren!' : 'Ronde klaar!',
      stars,
      correct: next.firstTryCorrect,
      total: next.total,
      xp: next.xp,
      bestStreak: next.bestStreak,
      wrongIds: [...new Set(next.log.filter((l) => !l.correct).map((l) => l.locId))],
      startedAt: startedAt.current,
      challenge,
      noStars: kind === 'training',
    });
  };

  const back = () => nav.back('hub');

  if (summary) {
    return (
      <>
        <MissionHeader title={TITLES[String(kind)]} onBack={back} />
        <Results s={summary} onAgain={restart} onHub={() => nav.go('hub', true)} onTrain={() => (kind === 'training' ? restart() : nav.go('training', true))} />
      </>
    );
  }
  if (!q) return null;

  const View = VIEWS[q.payload.kind];
  const part = challenge ? challengePartOf(q.payload.kind) : -1;
  const mission = kind === 'training' ? null : MISSION_BY_ID[kind];
  return (
    <>
      <MissionHeader
        title={mission?.title ?? TITLES.training}
        sub={challenge ? `Deel ${part + 1} van 3: ${CHALLENGE_PARTS[part].title}` : q.isRetry ? 'Herhaling: deze had je eerder fout' : `Vraag ${Math.min(round.index + 1, round.queue.length)} van ${round.queue.length}`}
        onBack={back}
        progress={{ done: round.index + (result ? 1 : 0), total: round.queue.length }}
        xp={round.xp}
        streak={round.streak}
      />
      <View key={`${run}-${q.key}`} q={q} loc={LOC_BY_ID[q.locId]} result={result} onResolve={onResolve} onNext={onNext} index={round.index} last={round.index + 1 >= round.queue.length} />
    </>
  );
}
