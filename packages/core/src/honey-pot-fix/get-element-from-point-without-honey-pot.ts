import type { Position } from '../internal-types';
import { isHoneyPotElement } from './is-honey-pot-element';

export function getElementFromPointWithoutHoneypot(client: Position): Element | null {
	return (
		document.elementsFromPoint(client.x, client.y).find((element) => !isHoneyPotElement(element)) ??
		null
	);
}
