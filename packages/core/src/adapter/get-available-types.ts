import type { NativeMediaType } from '../internal-types';
import { isAnAvailableType } from './is-an-available-type';

export function getAvailableTypes(transfer: DataTransfer): NativeMediaType[] {
	return Array.from(transfer.types).filter((type) =>
		isAnAvailableType({ type, value: transfer.getData(type) }),
	);
}
