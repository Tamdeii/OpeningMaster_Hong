import { describe,it,expect } from 'vitest';
import { countMoves,findChildByUci,flattenMainline,getAllBranches } from '../src/engine/moveTree';

const root={uci:'e2e4',san:'e4',children:[{uci:'e7e5',san:'e5',children:[{uci:'g1f3',san:'Nf3',children:[]},{uci:'f1c4',san:'Bc4',children:[]}]}]};
describe('moveTree',()=>{
 it('flattens mainline',()=>expect(flattenMainline(root).map(n=>n.san)).toEqual(['e4','e5','Nf3']));
 it('finds child',()=>expect(findChildByUci(root.children[0],'g1f3')?.san).toBe('Nf3'));
 it('enumerates branches and counts moves',()=>{expect(getAllBranches(root)).toHaveLength(4);expect(countMoves(root)).toBe(4)});
});
