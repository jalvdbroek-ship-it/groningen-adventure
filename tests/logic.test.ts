import { describe, expect, it } from 'vitest';
import { LOCATIONS, LOC_BY_NR, LOC_BY_ID, ALL_IDS } from '../src/data/worksheet.groningen';
import { GRONINGEN, NOORDZEE, WADDENZEE, EEMS } from '../src/data/mapShapes';
import { pointInPolygon } from '../src/lib/geometry';
import { hitTest } from '../src/lib/hitTest';
import { checkTyped, maskName, normalize } from '../src/lib/normalize';
import { applyAnswer, newStat, overallMastery, difficultyFor, toPractice } from '../src/lib/mastery';
import { comboBonus, starsForChallenge, starsForRound } from '../src/lib/scoring';
import { advance, createRound, currentQuestion, isFinished, resolve } from '../src/lib/round';
import { buildChallenge, buildFindRound, buildWriteRound, choiceOptions, numberOptions } from '../src/lib/questions';
import { mulberry32 } from '../src/lib/rng';
import { emptySave, sanitizeSave } from '../src/state/save';
import { awardBadges, challengeUnlocked, recordAnswer, recordDiscovery, recordRound } from '../src/state/progress';
import { levelFor } from '../src/data/levels';
import { cleanName, loadIndex, saveIndex, loadSave, writeSave, setStore, type KeyValueStore } from '../src/state/storage';

const WORKSHEET_NAMES = [
  'Eemshaven', 'Veendam', 'Haren', 'Rottumeroog', 'Groningen (stad)', 'Noordzee', 'Delfzijl', 'Winschoten',
  'Hoogezand-Sappemeer', 'Waddenzee', 'Eems', 'Stadskanaal', 'Groningen', 'Nationaal Park Lauwersmeer', 'Rottumerplaat',
];

describe('leerstof', () => {
  it('heeft alle 15 plekken met het nummer en de spelling van het werkblad', () => {
    expect(LOCATIONS).toHaveLength(15);
    WORKSHEET_NAMES.forEach((name, i) => expect(LOC_BY_NR[i + 1].name).toBe(name));
  });
  it('verwijst alleen naar bestaande plekken', () => {
    for (const l of LOCATIONS) for (const s of l.similar) expect(LOC_BY_ID[s]).toBeDefined();
  });
  it('heeft de symbolen binnen de juiste gebieden', () => {
    expect(pointInPolygon(LOC_BY_ID['groningen-provincie'].anchor, GRONINGEN)).toBe(true);
    expect(pointInPolygon(LOC_BY_ID['noordzee'].anchor, NOORDZEE)).toBe(true);
    expect(pointInPolygon(LOC_BY_ID['waddenzee'].anchor, WADDENZEE)).toBe(true);
    expect(pointInPolygon(LOC_BY_ID['eems'].anchor, EEMS)).toBe(true);
  });
});

describe('klikgebieden', () => {
  it('vindt elke plek op zijn eigen symbool', () => {
    for (const l of LOCATIONS) expect(hitTest(l.anchor, 0.45), l.name).toBe(l.id);
  });
  it('geeft Groningen (provincie) voor lege provincie en niets voor Duitsland', () => {
    expect(hitTest([400, 400], 0.45)).toBe('groningen-provincie');
    expect(hitTest([720, 150], 0.45)).toBeNull();
    expect(hitTest([300, 850], 0.45)).toBeNull();
  });
  it('scheidt de drie wateren', () => {
    expect(hitTest([100, 20], 0.45)).toBe('noordzee');
    expect(hitTest([150, 190], 0.45)).toBe('waddenzee');
    expect(hitTest([580, 200], 0.45)).toBe("eems");
  });
  it('kan Haren en de stad Groningen uit elkaar houden bij inzoomen', () => {
    expect(hitTest([327, 518], 1.5)).toBe('haren');
    expect(hitTest([293, 460], 1.5)).toBe('groningen-stad');
  });
});

describe('antwoord controleren', () => {
  const loc = (id: string) => LOC_BY_ID[id];
  it('negeert hoofdletters en extra spaties', () => {
    expect(checkTyped('  eemS HAVEN '.replace('S H', 'SH'), loc('eemshaven')).status).toBe('correct');
    expect(checkTyped('  delfzijl   ', loc('delfzijl')).status).toBe('correct');
    expect(checkTyped('Hoogezand - Sappemeer', loc('hoogezand-sappemeer')).status).toBe('correct');
    expect(checkTyped('nationaal   PARK lauwersmeer', loc('lauwersmeer')).status).toBe('correct');
  });
  it('accepteert Groningen (stad) met en zonder haakjes', () => {
    expect(checkTyped('Groningen (stad)', loc('groningen-stad')).status).toBe('correct');
    expect(checkTyped('groningen stad', loc('groningen-stad')).status).toBe('correct');
    expect(checkTyped('Groningen', loc('groningen-provincie')).status).toBe('correct');
  });
  it('waarschuwt bij stad versus provincie', () => {
    expect(checkTyped('Groningen', loc('groningen-stad')).status).toBe('mixup');
    expect(checkTyped('Groningen (stad)', loc('groningen-provincie')).status).toBe('mixup');
  });
  it('controleert de spelling', () => {
    expect(checkTyped('Hoogezand Sappemeer', loc('hoogezand-sappemeer')).status).toBe('near');
    expect(checkTyped('Winschotten', loc('winschoten')).status).toBe('near');
    expect(checkTyped('Lauwersmeer', loc('lauwersmeer')).status).toBe('near');
    expect(checkTyped('Veendaam', loc('veendam')).status).toBe('near');
  });
  it('keurt verkeerde antwoorden af', () => {
    expect(checkTyped('Veendam', loc('haren'), LOCATIONS).status).toBe('wrong');
    expect(checkTyped('', loc('haren')).status).toBe('wrong');
    expect(checkTyped('xyz', loc('eems')).status).toBe('wrong');
    expect(checkTyped('Noordzee', loc('waddenzee'), LOCATIONS).status).toBe('wrong');
  });
  it('normaliseert en maskeert', () => {
    expect(normalize('  A  -  B ')).toBe('a-b');
    expect(maskName('Eems')).toBe('E _ _ _');
  });
});

describe('score, levels en sterren', () => {
  it('geeft combo-bonus vanaf 3 goed achter elkaar', () => {
    expect([1, 2, 3, 4, 7, 20].map(comboBonus)).toEqual([0, 0, 10, 20, 50, 50]);
  });
  it('rekent sterren', () => {
    expect(starsForRound(10, 10)).toBe(3);
    expect(starsForRound(7, 10)).toBe(2);
    expect(starsForRound(2, 10)).toBe(1);
    expect(starsForChallenge(13, 15)).toBe(3);
    expect(starsForChallenge(10, 15)).toBe(2);
    expect(starsForChallenge(6, 15)).toBe(1);
    expect(starsForChallenge(3, 15)).toBe(0);
  });
  it('kent de vijf levels', () => {
    expect(levelFor(0).name).toBe('Beginnende Ontdekker');
    expect(levelFor(600).name).toBe('Kaartverkenner');
    expect(levelFor(2200).name).toBe('Groningen Kenner');
    expect(levelFor(4800).name).toBe('Provincie Expert');
    expect(levelFor(99999).name).toBe('Groningen Master');
    expect(levelFor(99999).fraction).toBe(1);
  });
});

describe('ronde en herhaling van fouten', () => {
  const rng = mulberry32(7);
  it('zet een foute vraag later nog eens terug, maar maar één keer', () => {
    const qs = buildFindRound({}, rng, undefined, 6);
    let r = createRound(qs);
    const wrongId = currentQuestion(r)!.locId;
    ({ round: r } = resolve(r, { correct: false, firstTry: false }, 100));
    expect(r.queue).toHaveLength(7);
    r = advance(r);
    const again = r.queue.find((q) => q.isRetry)!;
    expect(again.locId).toBe(wrongId);
    // opnieuw fout bij de herhaling: niet nog een keer terug
    while (currentQuestion(r) !== again) r = advance(r);
    ({ round: r } = resolve(r, { correct: false, firstTry: false }, 100));
    expect(r.queue).toHaveLength(7);
  });
  it('telt punten, combo en nauwkeurigheid goed', () => {
    let r = createRound(buildWriteRound({}, mulberry32(1), undefined, 5));
    let xp = 0;
    for (let i = 0; i < 5; i++) {
      const out = resolve(r, { correct: true, firstTry: true }, 100);
      r = advance(out.round);
      xp += out.award.base + out.award.bonus;
    }
    expect(isFinished(r)).toBe(true);
    expect(r.firstTryCorrect).toBe(5);
    expect(r.bestStreak).toBe(5);
    expect(xp).toBe(500 + 10 + 20 + 30);
    expect(r.xp).toBe(xp);
  });
  it('geeft halve punten na een tweede poging en breekt de combo', () => {
    let r = createRound(buildWriteRound({}, mulberry32(2), undefined, 3));
    ({ round: r } = resolve(r, { correct: true, firstTry: true }, 100));
    r = advance(r);
    const out = resolve(r, { correct: true, firstTry: false }, 100);
    expect(out.award.base).toBe(50);
    expect(out.round.streak).toBe(0);
    expect(out.round.firstTryCorrect).toBe(1);
  });
});

describe('adaptief oefenen', () => {
  it('past beheersing aan', () => {
    let s = newStat();
    s = applyAnswer(s, { correct: true, firstTry: true });
    expect(s.mastery).toBe(20);
    s = applyAnswer(s, { correct: false, firstTry: false });
    expect(s.mastery).toBe(0);
    expect(s.retry).toBe(true);
    s = applyAnswer(s, { correct: true, firstTry: true });
    expect(s.retry).toBe(false);
  });
  it('laat moeilijkheid meegroeien', () => {
    expect([0, 34, 35, 69, 70, 100].map(difficultyFor)).toEqual([0, 0, 1, 1, 2, 2]);
  });
  it('geeft zwakke plekken vaker', () => {
    const stats = Object.fromEntries(ALL_IDS.map((id) => [id, { ...newStat(), mastery: 100, seen: 5 }]));
    stats['haren'] = { ...newStat(), mastery: 0, seen: 3, retry: true };
    let hits = 0;
    for (let i = 0; i < 200; i++) if (buildFindRound(stats, mulberry32(i), undefined, 3).some((q) => q.locId === 'haren')) hits++;
    expect(hits).toBeGreaterThan(150);
    expect(toPractice(stats, ALL_IDS)).toEqual(['haren']);
  });
  it('verbergt hulp op de kaart bij hoge beheersing', () => {
    const strong = Object.fromEntries(ALL_IDS.map((id) => [id, { ...newStat(), mastery: 100 }]));
    expect(buildFindRound(strong, mulberry32(1))[0].payload.markers).toBe('none');
    expect(buildFindRound({}, mulberry32(1))[0].payload.markers).toBe('symbols');
    expect(overallMastery(strong, ALL_IDS)).toBe(100);
  });
});

describe('vragen', () => {
  it('maakt een uitdaging met alle 15 plekken en alle vraagtypes', () => {
    for (let seed = 0; seed < 20; seed++) {
      const qs = buildChallenge({}, mulberry32(seed));
      expect(qs).toHaveLength(15);
      expect(new Set(qs.map((q) => q.locId)).size).toBe(15);
      expect(new Set(qs.map((q) => q.payload.kind))).toEqual(new Set(['category', 'choice', 'number', 'drag', 'find', 'write']));
    }
  });
  it('geeft altijd vier unieke meerkeuzeopties met het goede antwoord', () => {
    for (const id of ALL_IDS) {
      const o = choiceOptions(id, mulberry32(3));
      expect(o).toHaveLength(4);
      expect(new Set(o).size).toBe(4);
      expect(o).toContain(id);
      const n = numberOptions(id, mulberry32(3));
      expect(new Set(n).size).toBe(4);
      expect(n).toContain(String(LOC_BY_ID[id].nr));
    }
  });
});

describe('voortgang, badges en opslag', () => {
  it('geeft badges en blijft kloppen bij herhalen', () => {
    let s = emptySave();
    s = recordDiscovery(s, 'haren').save;
    let res = awardBadges(s);
    expect(res.fresh).toEqual(['eerste-ontdekking']);
    res = awardBadges(res.save);
    expect(res.fresh).toEqual([]);
    s = recordRound(res.save, { mission: 2, xp: 1100, correct: 10, total: 10, stars: 3 });
    res = awardBadges(s);
    expect(res.fresh).toEqual(expect.arrayContaining(['kaartkampioen', 'foutloze-ronde']));
  });
  it('houdt beste score en sterren bij', () => {
    let s = recordRound(emptySave(), { mission: 3, xp: 800, correct: 8, total: 10, stars: 2 });
    s = recordRound(s, { mission: 3, xp: 500, correct: 5, total: 10, stars: 1 });
    expect(s.missions[3]).toMatchObject({ stars: 2, bestScore: 800, bestAccuracy: 80, plays: 2 });
  });
  it('registreert goede en foute antwoorden', () => {
    let s = recordAnswer(emptySave(), { locId: 'eems', correct: true, firstTry: true, xp: 120, streak: 3 });
    s = recordAnswer(s, { locId: 'eems', correct: false, firstTry: false, xp: 0, streak: 0 });
    expect(s.xp).toBe(120);
    expect(s.totals).toMatchObject({ correct: 1, wrong: 1, firstTry: 1 });
    expect(s.bestCombo).toBe(3);
    expect(s.stats['eems'].mastery).toBe(0);
  });
  it('opent de challenge pas na een ster in missie 1 t/m 4', () => {
    let s = emptySave();
    expect(challengeUnlocked(s)).toBe(false);
    for (const m of [1, 2, 3, 4] as const) s = { ...s, missions: { ...s.missions, [m]: { ...s.missions[m], stars: 1 } } };
    expect(challengeUnlocked(s)).toBe(true);
  });
  it('herstelt kapotte opgeslagen data', () => {
    expect(sanitizeSave(null).xp).toBe(0);
    expect(sanitizeSave({ xp: 'veel', discovered: ['haren', 'nepplek', 3], stats: 5, missions: { 2: { stars: 99 } } }).missions[2].stars).toBe(3);
    expect(sanitizeSave({ discovered: ['haren', 'nepplek', 3] }).discovered).toEqual(['haren']);
  });
  it('bewaart spelers apart', () => {
    const mem = new Map<string, string>();
    const kv: KeyValueStore = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => void mem.set(k, v), removeItem: (k) => void mem.delete(k) };
    setStore(kv);
    saveIndex({ activeId: 'a', sound: false, players: [{ id: 'a', name: 'Mila', color: '#ffc233', createdAt: 1 }, { id: 'b', name: 'Sem', color: '#ff6b4a', createdAt: 2 }] });
    writeSave('a', { ...emptySave(), xp: 700 });
    writeSave('b', { ...emptySave(), xp: 90 });
    expect(loadSave('a').xp).toBe(700);
    expect(loadSave('b').xp).toBe(90);
    expect(loadIndex().sound).toBe(false);
    expect(loadIndex().activeId).toBe('a');
    mem.set('groningen-adventure:v1:players', '{kapot');
    expect(loadIndex().players).toEqual([]);
    expect(cleanName('  <b>Mila</b>   de   vos  ')).toBe('bMila/b de vos');
  });
});
