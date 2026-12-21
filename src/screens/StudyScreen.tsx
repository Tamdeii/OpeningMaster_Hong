import { useMemo, useState } from 'react';
import type { Chess } from 'chess.js';
import type { Color, OpeningVariation, Locale } from '../types/chess';
import { ArrowOverlay, type ArrowInput } from '../components/ArrowOverlay';
import { ChessBoard } from '../components/ChessBoard';
import { MoveTreePanel } from '../components/MoveTreePanel';
import { loadFen, applyUci } from '../engine/boardEngine';
import { flattenMainline } from '../engine/moveTree';
import { t } from '../i18n/translations';
import { getStudyProgress, saveStudyProgress } from '../storage/localStore';

export function StudyScreen({ variation, orientation, locale, onChooseVariation }: {
  variation: OpeningVariation;
  orientation: Color;
  locale: Locale;
  onChooseVariation: () => void;
}) {
  const moves = useMemo(() => flattenMainline(variation.root), [variation]);
  const [index,setIndex]=useState(()=>getStudyProgress(variation.id,moves.length).moveIndex);
  const [showArrows,setShowArrows]=useState(true);
  const selectMove=(next:number)=>{
    const bounded=Math.max(-1,Math.min(next,moves.length-1));
    saveStudyProgress(variation.id,bounded,moves.length);
    setIndex(bounded);
  };
  const game = useMemo(()=> {
    const next=loadFen();
    for(let i=0;i<=index;i++) {
      try { applyUci(next,moves[i].uci); } catch { break; }
    }
    return next;
  },[index,moves]);
  const arrows:ArrowInput[] = showArrows && index>=-1 && moves[index+1]
    ? [{from:moves[index+1].uci.slice(0,2),to:moves[index+1].uci.slice(2,4),color:'green'}] : [];
  const noteKey=moves[index]?.noteKey;
  return (
    <div className="study-grid">
      <div>
        <div className="screen-toolbar">
          <button className="secondary-cta" type="button" onClick={onChooseVariation}>{t(locale,'back_to_variations')}</button>
        </div>
        <div className="coach-banner"><span className="badge book">♟</span><strong>{t(locale,'book_move')}</strong><span>{t(locale,noteKey || 'coach_ready')}</span></div>
        <ChessBoard game={game as Chess} orientation={orientation} arrows={arrows} lastMove={index>=0?[moves[index].uci.slice(0,2),moves[index].uci.slice(2,4)]:null}/>
        <div style={{display:'flex',gap:8,justifyContent:'center',marginTop:12}}>
          <button className="secondary-cta" disabled={index<0} onClick={()=>selectMove(index-1)}>{t(locale,'step_back')}</button>
          <button className="secondary-cta" onClick={()=>setShowArrows(v=>!v)}>{t(locale,'arrows')}: {showArrows?'ON':'OFF'}</button>
          <button className="primary-cta" disabled={index>=moves.length-1} onClick={()=>selectMove(index+1)}>{t(locale,'step_forward')}</button>
        </div>
      </div>
      <MoveTreePanel root={variation.root} activeIndex={index} onSelect={selectMove} badges={Object.fromEntries(moves.map((_,i)=>[i,'book']))}/>
    </div>
  );
}
