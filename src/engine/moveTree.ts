import type { MoveTreeNode } from '../types/chess';

export function flattenMainline(root: MoveTreeNode): MoveTreeNode[] {
  const result: MoveTreeNode[] = [];
  let node: MoveTreeNode | undefined = root;
  while (node) {
    result.push(node);
    node = node.children[0];
  }
  return result;
}

export function findChildByUci(parent: MoveTreeNode, uci: string): MoveTreeNode | undefined {
  return parent.children.find((child) => child.uci === uci);
}

export function getAllBranches(root: MoveTreeNode): MoveTreeNode[] {
  const branches: MoveTreeNode[] = [];
  const visit = (node: MoveTreeNode) => {
    branches.push(node);
    node.children.forEach(visit);
  };
  visit(root);
  return branches;
}

export function countMoves(root: MoveTreeNode): number {
  return getAllBranches(root).length;
}
