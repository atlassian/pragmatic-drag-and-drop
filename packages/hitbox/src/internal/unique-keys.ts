// Leaf module for hitbox symbol keys to avoid circular imports between
// barrel files (closest-edge, list-item, tree-item) and their attach/extract modules.

export const closestEdgeKey: symbol = Symbol('closestEdge');
export const listItemInstructionKey: symbol = Symbol('list-item-instruction');
export const treeItemInstructionKey: symbol = Symbol('tree-item-instruction');
