import type { EloState, Locale } from '../types/chess';

interface Props {
  state: EloState;
  dueCount: number;
  sound: boolean;
  locale: Locale;
  onSound: () => void;
  onLocale: (locale: Locale) => void;
}

export function ScoreHeader({ state, dueCount, sound, locale, onSound, onLocale }: Props) {
  return (
    <header className="topbar">
      <div className="brand">Memorize Chess Opening with Hong</div>
      <div className="stat-pill"><span>Opening Elo</span><strong>{state.openingElo}</strong></div>
      <div className="stat-pill"><span>Tactic Elo</span><strong>{state.tacticElo}</strong></div>
      <div className="stat-pill"><span>Points</span><strong>{state.points}</strong></div>
      <div className="stat-pill"><span>Streak</span><strong>🔥 {state.streakDays}</strong></div>
      <div className="stat-pill"><span>Due</span><strong>{dueCount}</strong></div>
      <button className="icon-button" title="Sound" onClick={onSound}>{sound?'🔊':'🔇'}</button>
      <div className="locale-switch">
        <button className={locale==='en'?'active':''} onClick={()=>onLocale('en')}>EN</button>
        <button className={locale==='vi'?'active':''} onClick={()=>onLocale('vi')}>VI</button>
      </div>
    </header>
  );
}
