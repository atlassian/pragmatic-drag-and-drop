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

it('should scroll left in an RTL container starting at scrollLeft = 0', () => {
	const { child, parentScrollContainer } = setupBasicScrollContainer();
	parentScrollContainer.style.direction = 'rtl';
	parentScrollContainer.scrollLeft = 0;

	const ordered: string[] = [];

	const cleanup = combine(
		appendToBody(parentScrollContainer),
		draggable({
			element: child,
		}),
		dropTargetForElements({
			element: child,
		}),
		autoScrollForElements({
			element: parentScrollContainer,
		}),
		setElementFromPoint(child),
		bind(parentScrollContainer, {
			type: 'scroll',
			listener: () => ordered.push('scroll'),
		}),
	);

	// Pointer near the left edge of the RTL container (x: 1, y: 500)
	userEvent.lift(child, { clientX: 1, clientY: 500 });

	// First frame initializes timing
	advanceTimersToNextFrame();
	stepScrollBy();
	expect(ordered).toEqual([]);

	// Second frame should scroll left (negative scrollLeft in RTL)
	advanceTimersToNextFrame();
	stepScrollBy();

	expect(ordered).toEqual(['scroll']);
	expect(parentScrollContainer.scrollLeft).toBeLessThan(0);

	cleanup();
});

it('should scroll right in an RTL container when scrolled left, and stop at scrollLeft = 0', () => {
	const { child, parentScrollContainer } = setupBasicScrollContainer();
	parentScrollContainer.style.direction = 'rtl';
	parentScrollContainer.scrollLeft = -500;

	const ordered: string[] = [];

	const cleanup = combine(
		appendToBody(parentScrollContainer),
		draggable({
			element: child,
		}),
		dropTargetForElements({
			element: child,
		}),
		autoScrollForElements({
			element: parentScrollContainer,
		}),
		setElementFromPoint(child),
		bind(parentScrollContainer, {
			type: 'scroll',
			listener: () => ordered.push('scroll'),
		}),
	);

	// Pointer near the right edge of the 1000x1000 RTL container
	userEvent.lift(child, { clientX: 999, clientY: 500 });

	advanceTimersToNextFrame();
	stepScrollBy();

	// Should scroll right toward 0 (increasing scrollLeft from -500)
	advanceTimersToNextFrame();
	stepScrollBy();

	expect(ordered).toEqual(['scroll']);
	expect(parentScrollContainer.scrollLeft).toBeGreaterThan(-500);
	ordered.length = 0;

	// Now move to rightmost bound (scrollLeft = 0): right edge must NOT call scrollBy
	parentScrollContainer.scrollLeft = 0;
	const scrollBySpy = jest.spyOn(parentScrollContainer, 'scrollBy');

	advanceTimersToNextFrame();
	stepScrollBy();

	expect(scrollBySpy).not.toHaveBeenCalled();
	expect(ordered).toEqual([]);
	expect(parentScrollContainer.scrollLeft).toBe(0);

	scrollBySpy.mockRestore();
	cleanup();
});
