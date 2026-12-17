import { useEffect, useState } from 'react';
import type { EloState, Locale, OpeningFamily, TacticPuzzle, SM2Record } from './types/chess';
import { openings } from './data/openings';
import { tactics } from './data/tactics';
import { ScoreHeader } from './components/ScoreHeader';
import { StudyScreen } from './screens/StudyScreen';
import { MemorizeScreen } from './screens/MemorizeScreen';
import { AuthModal } from './components/AuthModal';
import { t } from './i18n/translations';
import { loadElo, loadLocale, loadSM2, saveElo, saveLocale, saveSound, loadSound, saveSM2 } from './storage/localStore';
import { isDueForReview } from './engine/sm2';
import { isMuted, setMuted } from './engine/soundEffects';
import { apiRequest, type LeaderboardEntry, type UserProfile } from './api/client';

type Screen = 'library' | 'study' | 'memorize' | 'leaderboard';

export default function App() {
  const [locale, setLocale] = useState<Locale>(loadLocale);
  const [elo, setElo] = useState<EloState>(loadElo);
  const [sound, setSound] = useState(loadSound);
  const [screen, setScreen] = useState<Screen>('library');
  const [openingId, setOpeningId] = useState(openings[0].id);
  const [variationId, setVariationId] = useState(openings[0].variations[0].id);
  const [token, setToken] = useState<string | null>(()=>localStorage.getItem('openingmaster.token'));
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authOpen, setAuthOpen] = useState(!token && !localStorage.getItem('openingmaster.guest'));
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [apiOpenings, setApiOpenings] = useState<OpeningFamily[]>(openings);
  const [apiTactics, setApiTactics] = useState<TacticPuzzle[]>(tactics);
  const [syncMessage, setSyncMessage] = useState('');

  useEffect(()=>setMuted(!sound),[sound]);
  useEffect(()=>{saveElo(elo)},[elo]);
  useEffect(()=>{
    if (!token) return;
    Promise.all([
      apiRequest<UserProfile>('/api/auth/me', {}, token),
      apiRequest<{ elo: EloState; sm2: Record<string, SM2Record> }>('/api/progress', {}, token),
      apiRequest<OpeningFamily[]>('/api/openings'),
      apiRequest<TacticPuzzle[]>('/api/tactics'),
    ]).then(([profile, progress, serverOpenings, serverTactics])=>{
      setUser(profile);
      setElo(progress.elo);
      saveSM2(progress.sm2);
      setApiOpenings(serverOpenings);
      setApiTactics(serverTactics);
      setSyncMessage('');
    }).catch(()=>{
      setSyncMessage(locale==='vi'?'Không thể đồng bộ dữ liệu trên máy chủ.':'Cloud sync is unavailable.');
    });
  },[token,locale]);
  useEffect(()=>{
    if (screen !== 'leaderboard') return;
    apiRequest<LeaderboardEntry[]>('/api/leaderboard').then(setLeaderboard).catch(()=>setLeaderboard([]));
  },[screen,elo]);

  const openingList=apiOpenings.length?apiOpenings:openings;
  const tacticList=apiTactics.length?apiTactics:tactics;
  const opening=openingList.find((item)=>item.id===openingId) || openingList[0];
  const variation=opening.variations.find((item)=>item.id===variationId) || opening.variations[0];
  const dueCount=Object.values(loadSM2()).filter((record)=>isDueForReview(record)).length;
  const selectOpening=(id:string)=>{
    const selected=openings.find((item)=>item.id===id)!;
    setOpeningId(id);
    setVariationId(selected.variations[0].id);
  };
  const changeLocale=(next:Locale)=>{setLocale(next);saveLocale(next)};
  const toggleSound=()=>{setSound((value)=>{saveSound(!value);return !value})};
  const authenticate=(nextToken:string,nextUser:UserProfile)=>{
    localStorage.setItem('openingmaster.token',nextToken);
    setToken(nextToken);
    setUser(nextUser);
    setElo({ openingElo: nextUser.openingElo, tacticElo: nextUser.tacticElo, points: nextUser.points, streakDays: nextUser.streakDays });
    setAuthOpen(false);
    setSyncMessage('');
  };
  const continueGuest=()=>{localStorage.setItem('openingmaster.guest','true');setAuthOpen(false)};

  return (
    <div className="app-shell">
      <ScoreHeader state={elo} dueCount={dueCount} sound={sound&&!isMuted()} locale={locale} onSound={toggleSound} onLocale={changeLocale}/>
      <button className="account-button" onClick={()=>setAuthOpen(true)}>{user?.username ?? (locale==='vi'?'Khách':'Guest')}</button>
      {syncMessage && <div className="sync-notice">{syncMessage}</div>}
      <main className="content">
        {screen==='library' && (
          <section>
            <h1>{t(locale,'opening_library')}</h1>
            <div className="opening-grid">
              {openingList.map((item)=>(
                <article key={item.id} className={`card opening-card${item.id===openingId?' active':''}`} onClick={()=>selectOpening(item.id)}>
                  <span className="eco">{item.eco}</span>
                  <h3>{item.name}</h3>
                  <p>{t(locale,item.descriptionKey)}</p>
                  {item.id===openingId && item.variations.map((option)=>(
                    <button key={option.id} className={`secondary-cta${option.id===variationId?' active':''}`} style={{marginTop:8}} onClick={(event)=>{event.stopPropagation();setVariationId(option.id)}}>{option.name} · {option.eloRating}</button>
                  ))}
                </article>
              ))}
            </div>
          </section>
        )}
        {screen==='study' && <StudyScreen variation={variation} locale={locale}/>}
        {screen==='memorize' && <MemorizeScreen variation={variation} puzzles={tacticList.filter((item)=>item.openingId===openingId && item.variationId===variationId)} locale={locale} elo={elo} onElo={setElo} token={token} onSyncError={()=>setSyncMessage(locale==='vi'?'Tiến độ chưa đồng bộ lên máy chủ.':'Progress could not sync to the server.')}/>}
        {screen==='leaderboard' && (
          <section className="card leaderboard">
            <h1>{locale==='vi'?'Bảng xếp hạng':'Leaderboard'}</h1>
            {leaderboard.length === 0
              ? <p>{locale==='vi'?'Chưa có người chơi.':'No players yet.'}</p>
              : leaderboard.map((entry)=>(
                <div className={`leader-row${entry.username===user?.username?' current':''}`} key={entry.username}>
                  <strong>#{entry.rank}</strong><span>{entry.username}</span><span>{entry.combinedScore}</span>
                </div>
              ))}
          </section>
        )}
      </main>
      <nav className="bottom-nav">
        <button className={screen==='library'?'active':''} onClick={()=>setScreen('library')}>{t(locale,'library')}</button>
        <button className={screen==='study'?'active':''} onClick={()=>setScreen('study')}>{t(locale,'study')}</button>
        <button className={screen==='memorize'?'active':''} onClick={()=>setScreen('memorize')}>{t(locale,'memorize')}</button>
        <button className={screen==='leaderboard'?'active':''} onClick={()=>setScreen('leaderboard')}>{locale==='vi'?'Xếp hạng':'Ranks'}</button>
      </nav>
      <AuthModal open={authOpen} locale={locale} onClose={()=>setAuthOpen(false)} onAuthenticated={authenticate} onGuest={continueGuest}/>
    </div>
  );
}
