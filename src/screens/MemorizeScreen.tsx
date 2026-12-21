import { useEffect, useMemo, useRef, useState } from 'react';
import type { OpeningVariation, Locale, TacticPuzzle, EloState, MoveBadgeType, MoveInput, Square, Color } from '../types/chess';
import { ChessBoard } from '../components/ChessBoard';
import { applyUci, getLegalMovesFrom, loadFen, prepareOpeningDrillPosition, preparePuzzlePosition } from '../engine/boardEngine';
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
  openingColor: Color;
  puzzles: TacticPuzzle[];
  locale: Locale;
  elo: EloState;
  onElo: (next:EloState)=>void;
  token?: string | null;
  onSyncError?: () => void;
  onChooseVariation: () => void;
}

export function MemorizeScreen({ variation, openingColor, puzzles, locale, elo, onElo, token, onSyncError, onChooseVariation }: Props) {
  const [tab,setTab]=useState<'drill'|'tactics'>('drill');
  const [selected,setSelected]=useState<Square|null>(null);
  const [game,setGame]=useState(()=>loadFen());
  const [puzzleOrientation,setPuzzleOrientation]=useState<Color>('w');
  const [puzzleLastMove,setPuzzleLastMove]=useState<[Square,Square]|null>(null);
  const [drillLastMove,setDrillLastMove]=useState<[Square,Square]|null>(null);
  const [drillIndex,setDrillIndex]=useState(0);
  const [mistakes,setMistakes]=useState(0);
  const [hints,setHints]=useState(0);
  const [badge,setBadge]=useState<{square:Square;type:MoveBadgeType}|null>(null);
  const [shake,setShake]=useState(false);
  const [feedback,setFeedback]=useState(t(locale,'coach_ready'));
  const [puzzleIndex,setPuzzleIndex]=useState(0);
  const [puzzleMoveIndex,setPuzzleMoveIndex]=useState(0);
  const [completed,setCompleted]=useState(false);
  const [opponentPending,setOpponentPending]=useState(false);
  const opponentTimer=useRef<number|null>(null);
  const mainline=useMemo(()=>flattenMainline(variation.root),[variation]);
  const puzzle=puzzles[puzzleIndex];

  useEffect(()=>{ setPuzzleIndex(0); },[variation.id]);
  useEffect(()=>{ if(tab==='drill') resetDrill(); else resetPuzzle(); },[tab,variation,puzzle,puzzleIndex,openingColor]);
  useEffect(()=>()=>{if(opponentTimer.current!==null)window.clearTimeout(opponentTimer.current)},[]);

  const clearOpponentTimer=()=>{
    if(opponentTimer.current!==null){window.clearTimeout(opponentTimer.current);opponentTimer.current=null}
    setOpponentPending(false);
  };
  const resetDrill=()=>{
    clearOpponentTimer();setCompleted(false);setSelected(null);setMistakes(0);setHints(0);setBadge(null);setFeedback(t(locale,'coach_ready'));
    const start=prepareOpeningDrillPosition(mainline.map((move)=>move.uci),openingColor);
    setGame(start.game);setDrillIndex(start.moveIndex);setDrillLastMove(start.lastMove);
  };
  const resetPuzzle=()=>{
    clearOpponentTimer();setCompleted(false);setPuzzleMoveIndex(0);setSelected(null);setMistakes(0);setHints(0);setBadge(null);setPuzzleLastMove(null);setFeedback(t(locale,'coach_ready'));
    if(puzzle){
      const start=preparePuzzlePosition(puzzle.fen,puzzle.opponentBlunderUci);
      setGame(start.game);setPuzzleOrientation(start.orientation);setPuzzleLastMove(start.lastMove);
    }
  };
  const playerColor=tab==='drill'?openingColor:puzzleOrientation;
  const boardInteractive=!completed&&!opponentPending&&game.turn()===playerColor&&(tab==='drill'?mainline.length>0:Boolean(puzzle));
  const legalMoves:MoveInput[]=boardInteractive&&selected?getLegalMovesFrom(game,selected):[];

  const handleMove=(from:Square,to:Square)=>{
    if(!boardInteractive)return;
    if(tab==='drill') handleDrillMove(from,to);
    else handlePuzzleMove(from,to);
  };
  const handleSquareClick=(square:Square)=>{
    if(!boardInteractive)return;
    if(selected){
      if(legalMoves.some((move)=>move.to===square)){handleMove(selected,square);return}
      setSelected(null);
    }
    const piece=game.get(square as any);
    if(piece && piece.color===game.turn()) setSelected(square);
  };

  const handleDrillMove=(from:Square,to:Square)=>{
    if(!boardInteractive||game.turn()!==openingColor)return;
    const expected=mainline[drillIndex];
    if(!expected || `${from}${to}`!==expected.uci.slice(0,4)){
      setMistakes(v=>v+1);setBadge({square:to,type:'mistake'});setShake(true);window.setTimeout(()=>setShake(false),220);
      setFeedback(t(locale,'mistake'));playError();void vibrate('error');return;
    }
    const result=applyUci(game,expected.uci);const next=loadFen(game.fen());
    setGame(next);setSelected(null);setDrillLastMove([from,to]);setBadge({square:to,type:'best'});result.captured?playCapture():playMove();void vibrate('move');
    const nextIndex=drillIndex+1;
    if(nextIndex>=mainline.length){finishDrill();return}
    setDrillIndex(nextIndex);
    const opponent=mainline[nextIndex];
    if(opponent){
      setOpponentPending(true);
      opponentTimer.current=window.setTimeout(()=>{
        opponentTimer.current=null;
        if(completed)return;
        applyUci(next,opponent.uci);
        setGame(loadFen(next.fen()));
        setDrillLastMove([opponent.uci.slice(0,2),opponent.uci.slice(2,4)]);
        setDrillIndex(nextIndex+1);
        setBadge({square:opponent.uci.slice(2,4),type:'book'});
        setOpponentPending(false);
        if(nextIndex+1>=mainline.length)finishDrill();
      },350);
    }
  };
  const finishDrill=()=>{
    if(completed)return;
    clearOpponentTimer();setCompleted(true);setSelected(null);setDrillIndex(mainline.length);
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
  const finishPuzzle=(currentPuzzle:TacticPuzzle)=>{
    if(completed)return;
    clearOpponentTimer();setCompleted(true);setSelected(null);
    const accuracy=accuracyScore(mistakes,hints,false);
    const reward=calculateSessionReward(elo.tacticElo,currentPuzzle.rating,accuracy,mistakes,hints,elo.streakDays,40);
    onElo({...elo,tacticElo:Math.max(100,elo.tacticElo+reward.eloDelta),points:elo.points+reward.points});
    if (token) {
      apiRequest<{ elo: EloState }>('/api/progress/tactic', {
        method: 'POST',
        body: JSON.stringify({ puzzleId: currentPuzzle.id, mistakes, hints, itemElo: currentPuzzle.rating }),
      }, token).then((result)=>onElo(result.elo)).catch(()=>onSyncError?.());
    }
    setFeedback(t(locale,'completed'));playSuccess();void vibrate('success');
  };
  const handlePuzzleMove=(from:Square,to:Square)=>{
    if(!boardInteractive)return;
    if(!puzzle)return;
    const uci=`${from}${to}`;
    const expected=puzzle.solutionUci[puzzleMoveIndex];
    if(!expected||uci!==expected.slice(0,4)){
      setMistakes(v=>v+1);setBadge({square:to,type:'mistake'});setShake(true);window.setTimeout(()=>setShake(false),220);setFeedback(t(locale,'mistake'));playError();void vibrate('error');return;
    }
    const result=applyUci(game,expected);
    const next=loadFen(game.fen());
    setGame(next);setSelected(null);setPuzzleLastMove([from,to]);setBadge({square:to,type:'best'});
    result.captured?playCapture():playMove();void vibrate('move');
    const nextIndex=puzzleMoveIndex+1;
    if(nextIndex>=puzzle.solutionUci.length){
      setPuzzleMoveIndex(nextIndex);
      finishPuzzle(puzzle);
      return;
    }
    const opponent=puzzle.solutionUci[nextIndex];
    setOpponentPending(true);
    opponentTimer.current=window.setTimeout(()=>{
      opponentTimer.current=null;
      if(completed)return;
      applyUci(next,opponent);
      setGame(loadFen(next.fen()));
      setPuzzleLastMove([opponent.slice(0,2),opponent.slice(2,4)]);
      const nextPlayerIndex=nextIndex+1;
      setPuzzleMoveIndex(nextPlayerIndex);
      setBadge({square:opponent.slice(2,4),type:'book'});
      setOpponentPending(false);
      if(nextPlayerIndex>=puzzle.solutionUci.length)finishPuzzle(puzzle);
    },350);
  };
  const useHint=()=>{
    if(completed||opponentPending)return;
    setHints(v=>v+1);
    if(tab==='drill'){const move=mainline[drillIndex];setBadge(move?{square:move.uci.slice(2,4),type:'best'}:null)}
    else if(puzzle){const move=puzzle.solutionUci[puzzleMoveIndex];setBadge(move?{square:move.slice(2,4),type:'best'}:null)}
  };
  const shownPuzzle=puzzles.length? puzzle : null;

  return (
    <div>
      <div className="screen-toolbar">
        <button className="secondary-cta" type="button" onClick={onChooseVariation}>{t(locale,'back_to_variations')}</button>
      </div>
      <div className="tabs">
        <button className={`secondary-cta tab${tab==='drill'?' active':''}`} onClick={()=>setTab('drill')}>{t(locale,'variation_drill')}</button>
        <button className={`secondary-cta tab${tab==='tactics'?' active':''}`} onClick={()=>setTab('tactics')}>{t(locale,'opening_tactics')}</button>
      </div>
      <div className="memorize-layout">
        <div>
          <div className="coach-banner"><span className={`badge ${badge?.type || 'best'}`}>{badge?.type==='mistake'?'×':badge?.type==='book'?'♟':'✓'}</span><strong>{feedback}</strong><span className="delta">{mistakes} {t(locale,'mistake')}</span></div>
          <ChessBoard game={game} orientation={tab==='tactics'?puzzleOrientation:openingColor} lastMove={tab==='tactics'?puzzleLastMove:drillLastMove} interactive={boardInteractive} selected={selected} legalMoves={legalMoves} badge={badge} shake={shake} onSquareClick={handleSquareClick} onMove={handleMove}/>
        </div>
        <div className="card feedback-card">
          <h3>{tab==='drill'?t(locale,'variation_drill'):t(locale,'opening_tactics')}</h3>
          {tab==='drill'
            ? <p>{drillIndex}/{mainline.length}</p>
            : <p>{shownPuzzle ? `${shownPuzzle.themes.join(', ')} · ${shownPuzzle.rating}` : t(locale,'no_tactics_available')}</p>}
          {shownPuzzle && tab==='tactics' && <p>{t(locale,shownPuzzle.explanationKey)}</p>}
          <div className="progress-track"><div style={{width:`${tab==='drill'?Math.min(100,drillIndex/mainline.length*100):puzzles.length?Math.min(100,puzzleIndex/puzzles.length*100):0}%`}}/></div>
          <div style={{display:'flex',gap:8,marginTop:14}}>
            <button className="secondary-cta" disabled={completed||opponentPending} onClick={useHint}>{t(locale,'hint')}</button>
            <button className="secondary-cta" onClick={()=>tab==='drill'?resetDrill():resetPuzzle()}>{t(locale,'retry')}</button>
            {tab==='tactics' && <button className="primary-cta" disabled={!puzzles.length} onClick={()=>setPuzzleIndex(v=>(v+1)%puzzles.length)}>{t(locale,'next')}</button>}
          </div>
        </div>
      </div>
    </div>
  );
}
