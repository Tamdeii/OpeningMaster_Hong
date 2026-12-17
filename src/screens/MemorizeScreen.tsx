import { useEffect, useMemo, useState } from 'react';
import type { OpeningVariation, Locale, TacticPuzzle, EloState, MoveBadgeType, MoveInput, Square } from '../types/chess';
import { ChessBoard } from '../components/ChessBoard';
import { applyUci, getLegalMovesFrom, loadFen } from '../engine/boardEngine';
import { flattenMainline } from '../engine/moveTree';
import { t } from '../i18n/translations';
import { createInitialSM2, reviewSM2 } from '../engine/sm2';
import { accuracyScore, calculateSessionReward } from '../engine/eloScorer';
import { loadSM2, saveSM2 } from '../storage/localStore';
import { playCapture, playError, playMove, playSuccess } from '../engine/soundEffects';
import { vibrate } from '../engine/haptics';
import { apiRequest } from '../api/client';

interface Props {
  variation: OpeningVariation;
  puzzles: TacticPuzzle[];
  locale: Locale;
  elo: EloState;
  onElo: (next:EloState)=>void;
  token?: string | null;
  onSyncError?: () => void;
}

export function MemorizeScreen({ variation, puzzles, locale, elo, onElo, token, onSyncError }: Props) {
  const [tab,setTab]=useState<'drill'|'tactics'>('drill');
  const [selected,setSelected]=useState<Square|null>(null);
  const [game,setGame]=useState(()=>loadFen());
  const [drillIndex,setDrillIndex]=useState(0);
  const [mistakes,setMistakes]=useState(0);
  const [hints,setHints]=useState(0);
  const [badge,setBadge]=useState<{square:Square;type:MoveBadgeType}|null>(null);
  const [shake,setShake]=useState(false);
  const [feedback,setFeedback]=useState(t(locale,'coach_ready'));
  const [puzzleIndex,setPuzzleIndex]=useState(0);
  const mainline=useMemo(()=>flattenMainline(variation.root),[variation]);
  const puzzle=puzzles[puzzleIndex];

  useEffect(()=>{ if(tab==='drill') resetDrill(); else resetPuzzle(); },[tab,variation,puzzleIndex]);

  const resetDrill=()=>{setGame(loadFen());setDrillIndex(0);setSelected(null);setMistakes(0);setHints(0);setBadge(null);setFeedback(t(locale,'coach_ready'))};
  const resetPuzzle=()=>{ if(puzzle) { setGame(loadFen(puzzle.fen)); setSelected(null); setMistakes(0); setHints(0); setBadge(null); setFeedback(t(locale,'coach_ready')); } };
  const legalMoves:MoveInput[]=selected?getLegalMovesFrom(game,selected):[];

  const handleMove=(from:Square,to:Square)=>{
    if(tab==='drill') handleDrillMove(from,to);
    else handlePuzzleMove(from,to);
  };
  const handleSquareClick=(square:Square)=>{
    if(selected){
      if(legalMoves.some((move)=>move.to===square)){handleMove(selected,square);return}
      setSelected(null);
    }
    const piece=game.get(square as any);
    if(piece && piece.color===game.turn()) setSelected(square);
  };

  const handleDrillMove=(from:Square,to:Square)=>{
    const expected=mainline[drillIndex];
    if(!expected || `${from}${to}`!==expected.uci.slice(0,4)){
      setMistakes(v=>v+1);setBadge({square:to,type:'mistake'});setShake(true);window.setTimeout(()=>setShake(false),220);
      setFeedback(t(locale,'mistake'));playError();void vibrate('error');return;
    }
    const result=applyUci(game,expected.uci);const next=loadFen(game.fen());
    setGame(next);setSelected(null);setBadge({square:to,type:'best'});result.captured?playCapture():playMove();void vibrate('move');
    const nextIndex=drillIndex+1;
    if(nextIndex>=mainline.length){finishDrill();return}
    setDrillIndex(nextIndex);
    const opponent=mainline[nextIndex];
    if(opponent){window.setTimeout(()=>{applyUci(next,opponent.uci);setGame(loadFen(next.fen()));setDrillIndex(nextIndex+1);setBadge({square:opponent.uci.slice(2,4),type:'book'})},350)}
  };
  const finishDrill=()=>{
    const accuracy=accuracyScore(mistakes,hints,false);
    const reward=calculateSessionReward(elo.openingElo,variation.eloRating,accuracy,mistakes,hints,elo.streakDays,50);
    onElo({...elo,openingElo:Math.max(100,elo.openingElo+reward.eloDelta),points:elo.points+reward.points});
    const records=loadSM2();const key=`${variation.id}:${variation.eloRating}`;
    records[key]=reviewSM2(records[key] || createInitialSM2(),mistakes===0?5:3);
    saveSM2(records);setFeedback(t(locale,'completed'));playSuccess();void vibrate('success');
    if (token) {
      apiRequest<{ elo: EloState }>('/api/progress/memory', {
        method: 'POST',
        body: JSON.stringify({ key: `${variation.id}:${variation.eloRating}`, mistakes, hints, itemElo: variation.eloRating }),
      }, token).then((result)=>onElo(result.elo)).catch(()=>onSyncError?.());
    }
  };
  const handlePuzzleMove=(from:Square,to:Square)=>{
    if(!puzzle)return;
    const uci=`${from}${to}`;
    if(uci!==puzzle.solutionUci){
      setMistakes(v=>v+1);setBadge({square:to,type:'mistake'});setShake(true);window.setTimeout(()=>setShake(false),220);setFeedback(t(locale,'mistake'));playError();void vibrate('error');return;
    }
    try{
      applyUci(game,uci);const next=loadFen(game.fen());setGame(next);setSelected(null);setBadge({square:to,type:'best'});playCapture();void vibrate('move');
      const accuracy=accuracyScore(mistakes,hints,false);
      const reward=calculateSessionReward(elo.tacticElo,puzzle.rating,accuracy,mistakes,hints,elo.streakDays,40);
      onElo({...elo,tacticElo:Math.max(100,elo.tacticElo+reward.eloDelta),points:elo.points+reward.points});
      if (token) {
        apiRequest<{ elo: EloState }>('/api/progress/tactic', {
          method: 'POST',
          body: JSON.stringify({ puzzleId: puzzle.id, mistakes, hints, itemElo: puzzle.rating }),
        }, token).then((result)=>onElo(result.elo)).catch(()=>onSyncError?.());
      }
      setFeedback(t(locale,'completed'));playSuccess();void vibrate('success');
    }catch{
      setMistakes(v=>v+1);setBadge({square:to,type:'mistake'});setShake(true);playError();
    }
  };
  const useHint=()=>{
    setHints(v=>v+1);
    if(tab==='drill'){const move=mainline[drillIndex];setBadge(move?{square:move.uci.slice(2,4),type:'best'}:null)}
    else if(puzzle){setBadge({square:puzzle.solutionUci.slice(2,4),type:'best'})}
  };
  const shownPuzzle=puzzles.length? puzzle : null;

  return (
    <div>
      <div className="tabs">
        <button className={`secondary-cta tab${tab==='drill'?' active':''}`} onClick={()=>setTab('drill')}>{t(locale,'variation_drill')}</button>
        <button className={`secondary-cta tab${tab==='tactics'?' active':''}`} onClick={()=>setTab('tactics')}>{t(locale,'opening_tactics')}</button>
      </div>
      <div className="memorize-layout">
        <div>
          <div className="coach-banner"><span className={`badge ${badge?.type || 'best'}`}>{badge?.type==='mistake'?'×':badge?.type==='book'?'♟':'✓'}</span><strong>{feedback}</strong><span className="delta">{mistakes} {t(locale,'mistake')}</span></div>
          <ChessBoard game={game} selected={selected} legalMoves={legalMoves} badge={badge} shake={shake} onSquareClick={handleSquareClick} onMove={handleMove}/>
        </div>
        <div className="card feedback-card">
          <h3>{tab==='drill'?t(locale,'variation_drill'):t(locale,'opening_tactics')}</h3>
          {tab==='drill'
            ? <p>{drillIndex}/{mainline.length}</p>
            : <p>{shownPuzzle ? `${shownPuzzle.themes.join(', ')} · ${shownPuzzle.rating}` : 'No puzzle'}</p>}
          {shownPuzzle && tab==='tactics' && <p>{t(locale,shownPuzzle.explanationKey)}</p>}
          <div className="progress-track"><div style={{width:`${tab==='drill'?Math.min(100,drillIndex/mainline.length*100):puzzleIndex/puzzles.length*100}%`}}/></div>
          <div style={{display:'flex',gap:8,marginTop:14}}>
            <button className="secondary-cta" onClick={useHint}>{t(locale,'hint')}</button>
            <button className="secondary-cta" onClick={()=>tab==='drill'?resetDrill():resetPuzzle()}>{t(locale,'retry')}</button>
            {tab==='tactics' && <button className="primary-cta" onClick={()=>setPuzzleIndex(v=>(v+1)%puzzles.length)}>Next</button>}
          </div>
        </div>
      </div>
    </div>
  );
}
