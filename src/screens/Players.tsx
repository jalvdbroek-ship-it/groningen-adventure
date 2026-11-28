import { useState } from 'react';
import { Check, RotateCcw, Trash2, UserPlus } from 'lucide-react';
import { Modal } from '../components/ui';
import { BackButton } from '../components/Stage';
import { levelFor } from '../data/levels';
import { useGame } from '../state/GameContext';
import { useNav } from '../state/nav';
import { loadSave, MAX_PLAYERS } from '../state/storage';
import { PlayerSetup } from './Start';

/** Meerdere spelers op één apparaat: elk kind heeft een eigen voortgang. */
export function Players() {
  const { index, player, switchPlayer, removePlayer, restart } = useGame();
  const nav = useNav();
  const [adding, setAdding] = useState(false);
  const [confirm, setConfirm] = useState<null | { kind: 'delete' | 'reset'; id: string; name: string }>(null);

  return (
    <div className="flex min-h-0 flex-1 flex-col text-white">
      <header className="flex items-center gap-3 px-3 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2">
        <BackButton onClick={() => nav.back('start')} />
        <h1 className="font-display text-2xl font-bold">Wie speelt er?</h1>
      </header>
      <main className="mx-auto flex min-h-0 w-full max-w-md flex-1 flex-col gap-3 overflow-y-auto px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <p className="font-bold text-white/85">Elke speler heeft zijn eigen voortgang. Niemand overschrijft een ander.</p>
        <ul className="flex flex-col gap-3">
          {index.players.map((p) => {
            const s = loadSave(p.id);
            const active = p.id === player?.id;
            return (
              <li key={p.id} className={`card p-3 ${active ? 'ring-4 ring-sun' : ''}`}>
                <div className="flex items-center gap-3">
                  <span className="font-display grid h-12 w-12 shrink-0 place-items-center rounded-full border-[3px] border-night text-xl font-bold" style={{ background: p.color }}>
                    {p.name.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-display truncate text-xl leading-tight font-bold">{p.name}</p>
                    <p className="text-sm font-extrabold text-night/70">
                      Level {levelFor(s.xp).level} · {s.xp} XP
                    </p>
                  </div>
                  {active ? (
                    <span className="chip !bg-jade !text-night">
                      <Check size={16} strokeWidth={3.4} aria-hidden="true" /> Speelt nu
                    </span>
                  ) : (
                    <button type="button" className="btn btn-jade !min-h-11 !px-4 !text-base" onClick={() => { switchPlayer(p.id); nav.back('start'); }}>
                      Kies
                    </button>
                  )}
                </div>
                <div className="mt-2 flex gap-2">
                  {active && (
                    <button type="button" className="btn btn-light !min-h-11 flex-1 !text-sm" onClick={() => setConfirm({ kind: 'reset', id: p.id, name: p.name })}>
                      <RotateCcw size={16} strokeWidth={3} aria-hidden="true" /> Opnieuw beginnen
                    </button>
                  )}
                  <button type="button" className="btn btn-light !min-h-11 flex-1 !text-sm" onClick={() => setConfirm({ kind: 'delete', id: p.id, name: p.name })}>
                    <Trash2 size={16} strokeWidth={3} aria-hidden="true" /> Verwijder
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
        {adding ? (
          <PlayerSetup onDone={() => { setAdding(false); nav.back('start'); }} />
        ) : (
          index.players.length < MAX_PLAYERS && (
            <button type="button" className="btn btn-sky" onClick={() => setAdding(true)}>
              <UserPlus size={22} strokeWidth={3} aria-hidden="true" /> Nieuwe speler
            </button>
          )
        )}
      </main>
      {confirm && (
        <Modal title={confirm.kind === 'reset' ? 'Opnieuw beginnen?' : `${confirm.name} verwijderen?`} onClose={() => setConfirm(null)}>
          <p className="mb-4 text-lg font-bold">
            {confirm.kind === 'reset'
              ? `Alle XP, sterren en badges van ${confirm.name} worden gewist. Dit kan niet ongedaan worden gemaakt.`
              : `${confirm.name} en alle voortgang worden gewist. Dit kan niet ongedaan worden gemaakt.`}
          </p>
          <div className="flex gap-3">
            <button type="button" className="btn btn-light flex-1" onClick={() => setConfirm(null)}>Nee, laat maar</button>
            <button
              type="button"
              className="btn btn-coral flex-1"
              onClick={() => {
                if (confirm.kind === 'reset') restart();
                else removePlayer(confirm.id);
                setConfirm(null);
              }}
            >
              Ja, wissen
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
