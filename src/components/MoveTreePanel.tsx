import type { MoveTreeNode, MoveBadgeType } from '../types/chess';

interface Props {
  root: MoveTreeNode;
  activeIndex: number;
  onSelect: (index: number) => void;
  badges?: Record<number, MoveBadgeType>;
}

export function MoveTreePanel({ root, activeIndex, onSelect, badges }: Props) {
  const moves: MoveTreeNode[] = [];
  let node: MoveTreeNode | undefined = root;
  while (node) { moves.push(node); node = node.children[0]; }
  return (
    <div className="card move-panel">
      {Array.from({ length: Math.ceil(moves.length / 2) }, (_, row) => (
        <div className="move-row" key={row}>
          <span className="move-number">{row + 1}.</span>
          {[moves[row * 2], moves[row * 2 + 1]].map((move, col) => {
            if (!move) return <span key={col} />;
            const index = row * 2 + col;
            return <button key={move.uci} className={`move-button${activeIndex===index?' active':''}`} onClick={()=>onSelect(index)}>
              {move.san}{badges?.[index] ? ` ${badges[index] === 'best' ? '✓' : badges[index] === 'mistake' ? '×' : '♟'}` : ''}
            </button>;
          })}
        </div>
      ))}
    </div>
  );
}
