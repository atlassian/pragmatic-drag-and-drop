import type { Input } from '@atlaskit/pragmatic-drag-and-drop/internal-types';

import { attachInstruction } from '../../src/attach-instruction';
import { extractInstruction } from '../../src/extract-instruction';

function getDefaultInput(overrides: Partial<Input> = {}): Input {
	return {
		altKey: false,
		button: 0,
		buttons: 0,
		ctrlKey: false,
		metaKey: false,
		shiftKey: false,
		clientX: 0,
		clientY: 0,
		pageX: 0,
		pageY: 0,
		...overrides,
	};
}

function makeElement(rect: DOMRect): HTMLElement {
	const el = document.createElement('div');
	el.getBoundingClientRect = () => rect;
	return el;
}

describe('tree-item last-in-group minLevel reparent clamp (#125)', () => {
	it('should clamp desiredLevel to minLevel when provided in last-in-group mode', () => {
		const rect = DOMRect.fromRect({ x: 0, y: 0, width: 200, height: 40 });
		const element = makeElement(rect);

		// Pointer at x=5 (which would normally compute desiredLevel=0) on a level-2 last-in-group item
		// whose parent is NOT last in its group (so minLevel=1)
		const data = attachInstruction(
			{},
			{
				element,
				input: getDefaultInput({ clientX: 5, clientY: 30 }),
				currentLevel: 2,
				indentPerLevel: 20,
				mode: 'last-in-group',
				minLevel: 1,
			},
		);

		expect(extractInstruction(data)).toEqual({
			type: 'reparent',
			currentLevel: 2,
			desiredLevel: 1,
			indentPerLevel: 20,
		});
	});

	it('should not emit reparent when currentLevel <= minLevel', () => {
		const rect = DOMRect.fromRect({ x: 0, y: 0, width: 200, height: 40 });
		const element = makeElement(rect);

		const data = attachInstruction(
			{},
			{
				element,
				input: getDefaultInput({ clientX: 5, clientY: 35 }),
				currentLevel: 1,
				indentPerLevel: 20,
				mode: 'last-in-group',
				minLevel: 1,
			},
		);

		expect(extractInstruction(data)).toEqual({
			type: 'reorder-below',
			currentLevel: 1,
			indentPerLevel: 20,
		});
	});
});
