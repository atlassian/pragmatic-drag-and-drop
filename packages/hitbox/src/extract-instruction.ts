import { uniqueKey } from './tree-item';
import type { Instruction } from './tree-item';

export function extractInstruction(userData: Record<string | symbol, unknown>): Instruction | null {
	return (userData[uniqueKey] as Instruction) ?? null;
}
