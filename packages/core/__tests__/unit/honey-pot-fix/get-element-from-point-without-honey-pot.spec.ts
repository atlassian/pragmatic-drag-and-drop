import { fireEvent } from '@testing-library/dom';

import { draggable, dropTargetForElements } from '../../../src/adapter/element-adapter';
import { getElementFromPointWithoutHoneypot } from '../../../src/honey-pot-fix/get-element-from-point-without-honey-pot';
import { honeyPotDataAttribute } from '../../../src/honey-pot-fix/honey-pot-data-attribute';
import { combine } from '../../../src/public-utils/combine';
import {
	appendToBody,
	firePointer,
	getBubbleOrderedPath,
	getElements,
	reset,
	setElementFromPointWithPath,
} from '../_util';
import { findHoneyPot, getHoneyPot } from './_util';

afterEach(reset);

it('should return the second top most item if the top item is the honey pot', () => {
	const [element] = getElements('div');
	const ordered: string[] = [];
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(element),
		dropTargetForElements({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element,
			onGenerateDragPreview: () => ordered.push('dropTarget:preview'),
			onDragStart: () => ordered.push('dropTarget:start'),
			onDragEnter: () => ordered.push('dropTarget:enter'),
			onDragLeave: () => ordered.push('dropTarget:leave'),
			onDrop: () => ordered.push('dropTarget:drop'),
		}),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element,
			onGenerateDragPreview: () => ordered.push('draggable:preview'),
			onDragStart: () => ordered.push('draggable:start'),
			onDropTargetChange: () => ordered.push('draggable:change'),
			onDrop: () => ordered.push('draggable:drop'),
		}),
	);

	// @ts-expect-error - TS2345 - Value may be undefined.
	firePointer.down(element, { clientX: 1, clientY: 1 });
	// @ts-expect-error - TS2345 - Value may be undefined.
	firePointer.move(element, { clientX: 2, clientY: 2 });
	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragStart(element);
	// being accurate
	// @ts-expect-error - TS2345 - Value may be undefined.
	firePointer.cancel(element, { clientX: 0, clientY: 0 });

	expect(findHoneyPot()).toBeFalsy();
	expect(ordered).toEqual(['draggable:preview', 'dropTarget:preview']);
	ordered.length = 0;

	// @ts-expect-error
	requestAnimationFrame.step();
	expect(ordered).toEqual(['draggable:start', 'dropTarget:start']);

	const honeyPot = getHoneyPot();

	// @ts-expect-error - TS2322 - Value may be undefined.
	const path = getBubbleOrderedPath([honeyPot, element]);
	// @ts-expect-error - TS2322 - Value may be undefined.
	setElementFromPointWithPath(getBubbleOrderedPath([honeyPot, element]));

	// actual test
	expect(getElementFromPointWithoutHoneypot({ x: 2, y: 2 })).toBe(element);
	// Enabling direct usage of `elementsFromPoint`
	expect(document.elementsFromPoint(2, 2)).toEqual(path);
	// Enabling direct usage of `elementFromPoint`
	expect(document.elementFromPoint(2, 2)).toBe(honeyPot);

	cleanup();
});

it('should skip multiple stacked honey pot elements to find the underlying element', () => {
	const [honeyPot1, honeyPot2, element] = getElements('div');
	// @ts-expect-error - TS18048 - Value may be undefined.
	honeyPot1.setAttribute(honeyPotDataAttribute, 'true');
	// @ts-expect-error - TS18048 - Value may be undefined.
	honeyPot2.setAttribute(honeyPotDataAttribute, 'true');

	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(honeyPot1, honeyPot2, element),
		// @ts-expect-error - TS2322 - Value may be undefined.
		setElementFromPointWithPath([honeyPot1, honeyPot2, element]),
	);

	expect(getElementFromPointWithoutHoneypot({ x: 2, y: 2 })).toBe(element);

	cleanup();
});
