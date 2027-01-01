import { treeItemInstructionKey as uniqueKey } from './internal/unique-keys';
import type { Instruction } from './tree-item';

export function extractInstruction(userData: Record<string | symbol, unknown>): Instruction | null {
	return (userData[uniqueKey] as Instruction) ?? null;
}
