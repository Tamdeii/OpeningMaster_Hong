import { useEffect, useRef, useState } from 'react';
import type { EloState, Locale, OpeningFamily, TacticPuzzle, SM2Record } from './types/chess';
import { openings } from './data/openings';
import { matchesOpeningSearch } from './engine/openingSearch';
import { ScoreHeader } from './components/ScoreHeader';
import { StudyScreen } from './screens/StudyScreen';
import { MemorizeScreen } from './screens/MemorizeScreen';
import { AuthModal } from './components/AuthModal';
import { ProfileModal } from './components/ProfileModal';
import { OpeningMiniBoard } from './components/OpeningMiniBoard';
import { OpeningPickerSheet } from './components/OpeningPickerSheet';
import { t } from './i18n/translations';
import { clearLearningHistory, defaultElo, loadElo, loadLocale, loadSM2, loadStudyProgress, saveElo, saveLocale, saveSound, loadSound, saveSM2 } from './storage/localStore';
import { isDueForReview } from './engine/sm2';
import { flattenMainline } from './engine/moveTree';
import { setMuted } from './engine/soundEffects';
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
  const [profileOpen, setProfileOpen] = useState(false);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [tacticList, setTacticList] = useState<TacticPuzzle[]>([]);
  const [syncMessage, setSyncMessage] = useState('');
  const [openingSearch, setOpeningSearch] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [openingFilter, setOpeningFilter] = useState<'all' | 'incomplete' | 'learned'>('all');
  // ECO codes to exclude from the opening library
  const excludedEcoCodes = new Set(['a42', 'b06']); // Add more codes as needed
  const [filterOpen, setFilterOpen] = useState(false);
  const [pickerOpeningId, setPickerOpeningId] = useState<string | null>(null);
  const [pickerVariationId, setPickerVariationId] = useState<string | null>(null);

  useEffect(()=>{
    setMuted(!sound);
    saveSound(sound);
  },[sound]);
  useEffect(()=>{saveElo(elo)},[elo]);
  useEffect(()=>{
    if (!token) return;
    Promise.all([
      apiRequest<UserProfile>('/api/auth/me', {}, token),
      apiRequest<{ elo: EloState; sm2: Record<string, SM2Record> }>('/api/progress', {}, token),
    ]).then(([profile, progress])=>{
      setUser(profile);
      setElo(progress.elo);
      saveSM2(progress.sm2);
      setSyncMessage('');
    }).catch(()=>{
      setSyncMessage(locale==='vi'?'Không thể đồng bộ dữ liệu trên máy chủ.':'Cloud sync is unavailable.');
    });
  },[token,locale]);
  useEffect(()=>{
    if(screen!=='memorize'||tacticList.length>0)return;
    let active=true;
    import('./data/tactics').then(({tactics:localTactics})=>{
      if(active)setTacticList(localTactics);
    }).catch((error:unknown)=>{
      if(!active)return;
      const detail=error instanceof Error?error.message:String(error);
      setSyncMessage(locale==='vi'?`Không thể tải dữ liệu puzzle: ${detail}`:`Could not load puzzle data: ${detail}`);
    });
    return ()=>{active=false};
  },[screen,locale,tacticList.length]);
  useEffect(()=>{
    if (screen !== 'leaderboard') return;
    apiRequest<LeaderboardEntry[]>('/api/leaderboard').then(setLeaderboard).catch(()=>setLeaderboard([]));
  },[screen,elo]);

  const openingList=openings;
  const sm2Records=loadSM2();
  const studyProgress=loadStudyProgress();
  const getLearnedVariationIds=(item:OpeningFamily)=>item.variations
    .filter((option)=>(sm2Records[`${option.id}:${option.eloRating}`]?.repetitions ?? 0)>0 || studyProgress[option.id]?.completed===true)
    .map((option)=>option.id);
  const filteredOpeningList=openingList.filter((item)=>{
    // Exclude items with specific ECO codes
    if (excludedEcoCodes.has(item.eco.toLowerCase())) return false;
    if (!matchesOpeningSearch(item,openingSearch)) return false;
    const learnedCount=getLearnedVariationIds(item).length;
    if (openingFilter==='incomplete') return learnedCount<item.variations.length;
    if (openingFilter==='learned') return learnedCount===item.variations.length;
    return true;
  });
  const opening=openingList.find((item)=>item.id===openingId) || openingList[0];
  const variation=opening.variations.find((item)=>item.id===variationId) || opening.variations[0];
  const pickerOpening=openingList.find((item)=>item.id===pickerOpeningId);
  const dueCount=Object.values(sm2Records).filter((record)=>isDueForReview(record)).length;
  const openOpeningPicker=(selected:OpeningFamily)=>{
    setPickerOpeningId(selected.id);
    setPickerVariationId(
      selected.id===openingId && selected.variations.some((item)=>item.id===variationId)
        ? variationId
        : selected.variations[0].id,
    );
  };
  const startNextVariation=(selected:OpeningFamily)=>{
    const learnedIds=getLearnedVariationIds(selected);
    const next=selected.variations.find((item)=>!learnedIds.includes(item.id))
      ?? selected.variations.find((item)=>{
        const record=sm2Records[`${item.id}:${item.eloRating}`];
        return record ? isDueForReview(record) : false;
      })
      ?? selected.variations[0];
    setOpeningId(selected.id);
    setVariationId(next.id);
    setScreen('memorize');
  };
  const startPickedVariation=(nextScreen:'study'|'memorize')=>{
    if (!pickerOpening) return;
    const selected=pickerOpening.variations.find((item)=>item.id===pickerVariationId);
    if (!selected) throw new Error(`Selected variation "${pickerVariationId}" is not part of "${pickerOpening.id}".`);
    setOpeningId(pickerOpening.id);
    setVariationId(selected.id);
    setPickerOpeningId(null);
    setPickerVariationId(null);
    setScreen(nextScreen);
  };
  const changeLocale=(next:Locale)=>{setLocale(next);saveLocale(next)};
  const toggleSound=()=>setSound((value)=>!value);
  const authenticate=(nextToken:string,nextUser:UserProfile)=>{
    localStorage.setItem('openingmaster.token',nextToken);
    setToken(nextToken);
    setUser(nextUser);
    setElo({ openingElo: nextUser.openingElo, tacticElo: nextUser.tacticElo, points: nextUser.points, streakDays: nextUser.streakDays });
    setAuthOpen(false);
    setSyncMessage('');
  };
  const continueGuest=()=>{localStorage.setItem('openingmaster.guest','true');setAuthOpen(false)};
  const deleteCurrentProfile=()=>{
    localStorage.removeItem('openingmaster.token');
    localStorage.removeItem('openingmaster.guest');
    clearLearningHistory();
    setProfileOpen(false);
    setUser(null);
    setToken(null);
    setElo(defaultElo);
    setScreen('library');
    setPickerOpeningId(null);
    setPickerVariationId(null);
    setSyncMessage('');
    setAuthOpen(true);
  };

  return (
    <div className="app-shell">
      <ScoreHeader state={elo} dueCount={dueCount} sound={sound} locale={locale} onSound={toggleSound} onLocale={changeLocale}/>
      <button className="account-button" onClick={()=>user?setProfileOpen(true):setAuthOpen(true)}>{user?.name || user?.username || (locale==='vi'?'Khách':'Guest')}</button>
      {syncMessage && <div className="sync-notice">{syncMessage}</div>}
      <main className="content">
        {screen==='library' && (
          <section>
            <h1>{t(locale,'opening_library')}</h1>
            <div className="opening-library-toolbar">
              <div className="opening-search-wrap" role="search" aria-label={t(locale,'search_openings')}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg>
                <input
                  ref={searchInputRef}
                  id="opening-search"
                  className="opening-search"
                  type="search"
                  value={openingSearch}
                  onChange={(event)=>setOpeningSearch(event.target.value)}
                  onKeyDown={(event)=>{if(event.key==='Escape')setOpeningSearch('')}}
                  placeholder={t(locale,'search_openings')}
                  aria-label={t(locale,'search_openings')}
                  aria-controls="opening-results"
                  aria-describedby="opening-search-status"
                />
                {openingSearch && (
                  <button
                    className="opening-search-clear"
                    type="button"
                    aria-label={t(locale,'clear_search')}
                    title={t(locale,'clear_search')}
                    onClick={()=>{setOpeningSearch('');searchInputRef.current?.focus()}}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"/></svg>
                  </button>
                )}
              </div>
              <div className="opening-filter-wrap">
                <button
                  className={`opening-filter-button${filterOpen||openingFilter!=='all'?' active':''}`}
                  type="button"
                  aria-label={t(locale,'filter_openings')}
                  aria-expanded={filterOpen}
                  aria-pressed={openingFilter!=='all'}
                  onClick={()=>setFilterOpen((value)=>!value)}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M4 7h10M18 7h2M4 17h2m4 0h10"/>
                    <circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>
                  </svg>
                </button>
                {filterOpen && (
                  <div className="opening-filter-menu" role="group" aria-label={t(locale,'filter_openings')}>
                    {(['all','incomplete','learned'] as const).map((filter)=>(
                      <button
                        key={filter}
                        type="button"
                        className={openingFilter===filter?'active':''}
                        onClick={()=>{setOpeningFilter(filter);setFilterOpen(false)}}
                      >
                        {t(locale,`opening_filter_${filter}`)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <p id="opening-search-status" className="opening-search-status" role="status" aria-live="polite">
              {t(locale,filteredOpeningList.length===1?'opening_count_single':'opening_count',{count:filteredOpeningList.length})}
            </p>
            <div id="opening-results" className="opening-library-grid">
              {filteredOpeningList.map((item)=>{
                const learnedIds=getLearnedVariationIds(item);
                const previewVariation=item.id===openingId
                  ? item.variations.find((option)=>option.id===variationId) ?? item.variations[0]
                  : item.variations[0];
                const previewMoves=flattenMainline(previewVariation.root)
                  .slice(0,4)
                  .map((move,index)=>`${index%2===0?`${Math.floor(index/2)+1}. `:''}${move.san}`)
                  .join(' ');
                const progress=learnedIds.length/item.variations.length*100;
                return (
                  <article className="opening-library-card" key={item.id}>
                    <button className="opening-card-main" type="button" onClick={()=>openOpeningPicker(item)}>
                      <OpeningMiniBoard variation={previewVariation} openingName={item.name} locale={locale} orientation={previewVariation.color ?? item.color ?? 'w'}/>
                      <span className="opening-card-copy">
                        <span className="opening-card-heading">
                          <strong>{item.name}{item.color === 'w' ? ' - WHITE' : ' - BLACK'}</strong>
                          <span className="eco">{item.eco}</span>
                        </span>
                        <span className="opening-card-moves">{previewMoves}</span>
                        <span className="opening-card-variation-count">
                          {t(locale,item.variations.length===1?'opening_variation_count_single':'opening_variation_count',{count:item.variations.length})}
                        </span>
                      </span>
                    </button>
                    <div className="opening-card-progress">
                      <div className="opening-progress-track" aria-hidden="true">
                        <span style={{width:`${progress}%`}}/>
                      </div>
                      <div className="opening-card-footer">
                        <span>{t(locale,'opening_lines_learned',{learned:learnedIds.length,total:item.variations.length})}</span>
                        <button type="button" onClick={()=>startNextVariation(item)}>{t(locale,'continue_opening')} <span aria-hidden="true">›</span></button>
                      </div>
                    </div>
                  </article>
                );
              })}
              {filteredOpeningList.length===0 && <p className="opening-search-empty">{t(locale,'no_openings_found')}</p>}
            </div>
          </section>
        )}
        {screen==='study' && <StudyScreen key={variation.id} variation={variation} orientation={variation.color ?? opening.color ?? 'w'} locale={locale} onChooseVariation={()=>openOpeningPicker(opening)}/>}
        {screen==='memorize' && <MemorizeScreen key={variation.id} variation={variation} openingColor={variation.color ?? opening.color ?? 'w'} puzzles={tacticList.filter((item)=>item.openingId===openingId && item.variationId===variationId)} locale={locale} elo={elo} onElo={setElo} token={token} onSyncError={()=>setSyncMessage(locale==='vi'?'Tiến độ chưa đồng bộ lên máy chủ.':'Progress could not sync to the server.')} onChooseVariation={()=>openOpeningPicker(opening)}/>}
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
      {pickerOpening && (
        <OpeningPickerSheet
          opening={pickerOpening}
          selectedVariationId={pickerVariationId ?? pickerOpening.variations[0].id}
          learnedVariationIds={getLearnedVariationIds(pickerOpening)}
          locale={locale}
          onSelectVariation={setPickerVariationId}
          onClose={()=>{setPickerOpeningId(null);setPickerVariationId(null)}}
          onAction={startPickedVariation}
        />
      )}
      <AuthModal open={authOpen} locale={locale} onClose={()=>setAuthOpen(false)} onAuthenticated={authenticate} onGuest={continueGuest}/>
      {user && token && <ProfileModal open={profileOpen} locale={locale} token={token} user={user} onClose={()=>setProfileOpen(false)} onUpdated={setUser} onDeleted={deleteCurrentProfile}/>}
    </div>
  );
}
