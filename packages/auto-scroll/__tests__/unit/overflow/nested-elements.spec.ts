import { fireEvent } from '@testing-library/dom';
import { bind } from 'bind-event-listener';

import {
	draggable,
	dropTargetForElements,
} from '@atlaskit/pragmatic-drag-and-drop/adapter/element-adapter';
import type { Position } from '@atlaskit/pragmatic-drag-and-drop/internal-types';
import { combine } from '@atlaskit/pragmatic-drag-and-drop/utils/combine';
import { skipAutoA11yFile } from '@atlassian/a11y-jest-testing/skip-file-decorator';

import { unsafeOverflowAutoScrollForElements } from '../../../src/entry-point/unsafe-overflow/element';
import { isWithin } from '../../../src/shared/is-within';
import {
	advanceTimersToNextFrame,
	appendToBody,
	reset,
	setElementFromPoint,
	setStartSystemTime,
	setupNestedScrollContainers,
	stepScrollBy,
	userEvent,
} from '../_util';

// Using modern timers as it is important that the system clock moves in sync with the frames.
// We need this as we are keeping track of when a drop target is entered into.
jest.useFakeTimers();
setStartSystemTime();

// This file exposes one or more accessibility violations. Testing is currently skipped but violations need to
// be fixed in a timely manner or result in escalation. Once all violations have been fixed, you can remove
// the next line and associated import. For more information, see go/afm-a11y-tooling:jest
skipAutoA11yFile();

beforeEach(reset);

test('a parent should allow a child to be overflow scrolled (when the parent is registered before the child)', () => {
	const [child, parent, grandParent] = setupNestedScrollContainers([
		// child
		{ width: 10000, height: 10000 },
		// parent
		// We are making space above the the `parent` so
		// that it can have overflow scrolling inside of the `grandParent`.
		// We want to check that the `grandParent` does not block
		// auto scrolling of it's children
		{ width: 5000, height: 5000, x: 0, y: 10 },
		// grandparent,
		{ width: 1000, height: 1000 },
	]);

	const ordered: string[] = [];

	const cleanup = combine(
		// @ts-expect-error - TS2345 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
		appendToBody(grandParent),
		draggable({
			// @ts-expect-error - TS2322 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
			element: child,
			onDragStart: () => ordered.push('draggable:start'),
			onDrop: () => ordered.push('draggable:drop'),
		}),
		dropTargetForElements({
			// @ts-expect-error - TS2322 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
			element: child,
			onDragStart: () => ordered.push('child:start'),
			onDrop: () => ordered.push('child:drop'),
		}),
		dropTargetForElements({
			// @ts-expect-error - TS2322 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
			element: parent,
			onDragStart: () => ordered.push('parent:start'),
			onDrop: () => ordered.push('parent:drop'),
		}),
		dropTargetForElements({
			// @ts-expect-error - TS2322 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
			element: grandParent,
			onDragStart: () => ordered.push('grandParent:start'),
			onDrop: () => ordered.push('grandParent:drop'),
		}),
		// Registering the `grandParent` first.
		// We are testing that when `grandParent` cannot be scrolled,
		// `parent` still can be.
		unsafeOverflowAutoScrollForElements({
			// @ts-expect-error - TS2322 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
			element: grandParent,
			getOverflow: () => ({
				forTopEdge: {
					left: 0,
					right: 0,
					top: 100,
				},
			}),
		}),
		unsafeOverflowAutoScrollForElements({
			// @ts-expect-error - TS2322 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
			element: parent,
			getOverflow: () => ({
				forTopEdge: {
					left: 0,
					right: 0,
					top: 100,
				},
			}),
		}),
		// @ts-expect-error - TS2345 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
		setElementFromPoint(child),
		bind(window, {
			type: 'scroll',
			listener: (event) => {
				if (event.target === grandParent) {
					ordered.push('grandParent:scroll');
					return;
				}
				if (event.target === parent) {
					// console.log('parent', parent.scrollTop, parent.scrollLeft);
					ordered.push('parent:scroll');
					return;
				}
				ordered.push('unknown:scroll');
			},
			// scroll events do not bubble, so leveraging the capture phase
			options: { capture: true },
		}),
	);
	// @ts-expect-error - TS2345 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
	let unsetElementFromPoint = setElementFromPoint(child);

	// Set some initial scroll on the scroll containers
	// These are in the range where auto scrolling will occur on both
	// @ts-expect-error - TS18048 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
	parent.scrollTop = 2;
	// @ts-expect-error - TS18048 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
	grandParent.scrollTop = 2;

	// lifting the mid point visible area
	// @ts-expect-error - TS2345 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
	userEvent.lift(child, {
		clientX:
			// @ts-expect-error - TS18048 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
			grandParent.getBoundingClientRect().left + grandParent.getBoundingClientRect().width / 2,
		clientY:
			// @ts-expect-error - TS18048 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
			grandParent.getBoundingClientRect().top + grandParent.getBoundingClientRect().height / 2,
	});

	expect(ordered).toEqual(['draggable:start', 'child:start', 'parent:start', 'grandParent:start']);
	ordered.length = 0;

	// on first frame, there is no auto scroll as
	// we don't know what the scroll speed should be until
	// a single frame has passed
	advanceTimersToNextFrame();
	stepScrollBy();

	expect(ordered).toEqual([]);

	// on second frame there will be no auto scrolling as we have not set up "over element"
	// auto scrolling
	advanceTimersToNextFrame();
	stepScrollBy();

	expect(ordered).toEqual([]);

	const aboveParent: Position = {
		// @ts-expect-error - TS18048 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
		x: grandParent.getBoundingClientRect().left + grandParent.getBoundingClientRect().width / 2,
		// over grandParent, but in the overflow scroll area of parent
		// @ts-expect-error - TS18048 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
		y: grandParent.getBoundingClientRect().top + 2,
	};

	// validating our point is where we expect
	expect(
		isWithin({
			client: aboveParent,
			// @ts-expect-error - TS18048 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
			clientRect: grandParent.getBoundingClientRect(),
		}),
	).toBe(true);
	expect(
		isWithin({
			client: aboveParent,
			// @ts-expect-error - TS18048 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
			clientRect: parent.getBoundingClientRect(),
		}),
	).toBe(false);

	// moving above parent sibling
	// @ts-expect-error - TS2345 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
	fireEvent.dragOver(grandParent, {
		clientX: aboveParent.x,
		clientY: aboveParent.y,
	});
	unsetElementFromPoint();
	// @ts-expect-error - TS2345 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
	unsetElementFromPoint = setElementFromPoint(grandParent);

	// now expecting just the parent to scroll
	advanceTimersToNextFrame();
	stepScrollBy();

	expect(ordered).toEqual(['parent:scroll']);
	ordered.length = 0;

	cleanup();
});

test('a parent should allow a child to be overflow scrolled (when the parent is registered after the child)', () => {
	const [child, parent, grandParent] = setupNestedScrollContainers([
		// child
		{ width: 10000, height: 10000 },
		// parent
		// We are making space above the the `parent` so
		// that it can have overflow scrolling inside of the `grandParent`.
		// We want to check that the `grandParent` does not block
		// auto scrolling of it's children
		{ width: 5000, height: 5000, x: 0, y: 10 },
		// grandparent,
		{ width: 1000, height: 1000 },
	]);

	const ordered: string[] = [];

	const cleanup = combine(
		// @ts-expect-error - TS2345 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
		appendToBody(grandParent),
		draggable({
			// @ts-expect-error - TS2322 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
			element: child,
			onDragStart: () => ordered.push('draggable:start'),
			onDrop: () => ordered.push('draggable:drop'),
		}),
		dropTargetForElements({
			// @ts-expect-error - TS2322 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
			element: child,
			onDragStart: () => ordered.push('child:start'),
			onDrop: () => ordered.push('child:drop'),
		}),
		dropTargetForElements({
			// @ts-expect-error - TS2322 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
			element: parent,
			onDragStart: () => ordered.push('parent:start'),
			onDrop: () => ordered.push('parent:drop'),
		}),
		dropTargetForElements({
			// @ts-expect-error - TS2322 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
			element: grandParent,
			onDragStart: () => ordered.push('grandParent:start'),
			onDrop: () => ordered.push('grandParent:drop'),
		}),
		// Registering the `parent` first.
		// We are testing that when `grandParent` cannot be scrolled,
		// `parent` still can be.
		unsafeOverflowAutoScrollForElements({
			// @ts-expect-error - TS2322 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
			element: parent,
			getOverflow: () => ({
				forTopEdge: {
					left: 0,
					right: 0,
					top: 100,
				},
			}),
		}),
		unsafeOverflowAutoScrollForElements({
			// @ts-expect-error - TS2322 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
			element: grandParent,
			getOverflow: () => ({
				forTopEdge: {
					left: 0,
					right: 0,
					top: 100,
				},
			}),
		}),
		// @ts-expect-error - TS2345 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
		setElementFromPoint(child),
		bind(window, {
			type: 'scroll',
			listener: (event) => {
				if (event.target === grandParent) {
					ordered.push('grandParent:scroll');
					return;
				}
				if (event.target === parent) {
					// console.log('parent', parent.scrollTop, parent.scrollLeft);
					ordered.push('parent:scroll');
					return;
				}
				ordered.push('unknown:scroll');
			},
			// scroll events do not bubble, so leveraging the capture phase
			options: { capture: true },
		}),
	);
	// @ts-expect-error - TS2345 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
	let unsetElementFromPoint = setElementFromPoint(child);

	// Set some initial scroll on the scroll containers
	// These are in the range where auto scrolling will occur on both
	// @ts-expect-error - TS18048 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
	parent.scrollTop = 2;
	// @ts-expect-error - TS18048 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
	grandParent.scrollTop = 2;

	// lifting the mid point visible area
	// @ts-expect-error - TS2345 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
	userEvent.lift(child, {
		clientX:
			// @ts-expect-error - TS18048 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
			grandParent.getBoundingClientRect().left + grandParent.getBoundingClientRect().width / 2,
		clientY:
			// @ts-expect-error - TS18048 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
			grandParent.getBoundingClientRect().top + grandParent.getBoundingClientRect().height / 2,
	});

	expect(ordered).toEqual(['draggable:start', 'child:start', 'parent:start', 'grandParent:start']);
	ordered.length = 0;

	// on first frame, there is no auto scroll as
	// we don't know what the scroll speed should be until
	// a single frame has passed
	advanceTimersToNextFrame();
	stepScrollBy();

	expect(ordered).toEqual([]);

	// on second frame there will be no auto scrolling as we have not set up "over element"
	// auto scrolling
	advanceTimersToNextFrame();
	stepScrollBy();

	expect(ordered).toEqual([]);

	const aboveParent: Position = {
		// @ts-expect-error - TS18048 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
		x: grandParent.getBoundingClientRect().left + grandParent.getBoundingClientRect().width / 2,
		// over grandParent, but in the overflow scroll area of parent
		// @ts-expect-error - TS18048 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
		y: grandParent.getBoundingClientRect().top + 2,
	};

	// validating our point is where we expect
	expect(
		isWithin({
			client: aboveParent,
			// @ts-expect-error - TS18048 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
			clientRect: grandParent.getBoundingClientRect(),
		}),
	).toBe(true);
	expect(
		isWithin({
			client: aboveParent,
			// @ts-expect-error - TS18048 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
			clientRect: parent.getBoundingClientRect(),
		}),
	).toBe(false);

	// moving above parent sibling
	// @ts-expect-error - TS2345 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
	fireEvent.dragOver(grandParent, {
		clientX: aboveParent.x,
		clientY: aboveParent.y,
	});
	unsetElementFromPoint();
	// @ts-expect-error - TS2345 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
	unsetElementFromPoint = setElementFromPoint(grandParent);

	// now expecting just the parent to scroll
	advanceTimersToNextFrame();
	stepScrollBy();

	expect(ordered).toEqual(['parent:scroll']);
	ordered.length = 0;

	cleanup();
});
