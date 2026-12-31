import { bind } from 'bind-event-listener';

import {
	draggable,
	dropTargetForElements,
} from '@atlaskit/pragmatic-drag-and-drop/adapter/element-adapter';
import { combine } from '@atlaskit/pragmatic-drag-and-drop/utils/combine';

import { autoScrollForElements } from '../../../src/entry-point/element';
import {
	advanceTimersToNextFrame,
	appendToBody,
	reset,
	setElementFromPoint,
	setStartSystemTime,
	setupBasicScrollContainer,
	stepScrollBy,
	userEvent,
} from '../_util';

jest.useFakeTimers();
setStartSystemTime();

beforeEach(reset);

it('should keep the rAF loop running on subsequent frames if a consumer callback throws', () => {
	const { child, parentScrollContainer } = setupBasicScrollContainer();
	const ordered: string[] = [];
	let shouldThrow = true;

	const cleanup = combine(
		appendToBody(parentScrollContainer),
		draggable({ element: child }),
		dropTargetForElements({ element: child }),
		autoScrollForElements({
			element: parentScrollContainer,
			canScroll: () => {
				if (shouldThrow) {
					shouldThrow = false;
					throw new Error('transient canScroll error');
				}
				return true;
			},
		}),
		setElementFromPoint(child),
		bind(parentScrollContainer, {
			type: 'scroll',
			listener: () => ordered.push('scroll'),
		}),
	);

	parentScrollContainer.scrollTop = 500;
	parentScrollContainer.scrollLeft = 500;

	userEvent.lift(child, { clientX: 1, clientY: 1 });

	// Frame 1: initializes timing
	advanceTimersToNextFrame();
	stepScrollBy();
	expect(ordered).toEqual([]);

	// Frame 2: canScroll throws
	expect(() => {
		advanceTimersToNextFrame();
	}).toThrow('transient canScroll error');
	stepScrollBy();
	expect(ordered).toEqual([]);

	// Frame 3: rAF loop must still be alive and scroll normally
	advanceTimersToNextFrame();
	stepScrollBy();
	expect(ordered).toEqual(['scroll']);

	cleanup();
});
