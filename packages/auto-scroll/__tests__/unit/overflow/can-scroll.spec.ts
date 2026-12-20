import { fireEvent } from '@testing-library/dom';
import { bind } from 'bind-event-listener';

import {
	draggable,
	dropTargetForElements,
} from '@atlaskit/pragmatic-drag-and-drop/adapter/element-adapter';
import { combine } from '@atlaskit/pragmatic-drag-and-drop/utils/combine';
import { skipAutoA11yFile } from '@atlassian/a11y-jest-testing/skip-file-decorator';

import { unsafeOverflowAutoScrollForElements } from '../../../src/entry-point/unsafe-overflow/element';
import {
	advanceTimersToNextFrame,
	appendToBody,
	reset,
	setElementFromPoint,
	setStartSystemTime,
	setupBasicScrollContainer,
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

it('should not scroll scroll containers that have canScroll: () => false', () => {
	const { child, parentScrollContainer } = setupBasicScrollContainer();
	const ordered: string[] = [];
	let isAutoScrollingAllowed: boolean = true;

	const cleanup = combine(
		appendToBody(parentScrollContainer),
		draggable({
			element: child,
			onDragStart: () => ordered.push('draggable:start'),
		}),
		dropTargetForElements({
			element: child,
			onDragStart: () => ordered.push('dropTarget:start'),
		}),
		unsafeOverflowAutoScrollForElements({
			element: parentScrollContainer,
			canScroll: () => isAutoScrollingAllowed,
			getOverflow: () => ({
				forBottomEdge: {
					left: 0,
					right: 0,
					bottom: 100,
				},
			}),
		}),
		bind(parentScrollContainer, {
			type: 'scroll',
			listener: () => ordered.push('scroll event'),
		}),
	);
	let unsetElementFromPoint = setElementFromPoint(child);

	// Scroll container is now looking over the center of the element
	parentScrollContainer.scrollTop = 500;
	parentScrollContainer.scrollLeft = 500;

	// lifting on mid point
	// This will not cause auto scrolling as we have not setup the "over element" auto scroller
	userEvent.lift(child, {
		clientX:
			parentScrollContainer.getBoundingClientRect().left +
			parentScrollContainer.getBoundingClientRect().width,
		clientY:
			parentScrollContainer.getBoundingClientRect().top +
			parentScrollContainer.getBoundingClientRect().height / 2,
	});

	expect(ordered).toEqual(['draggable:start', 'dropTarget:start']);
	ordered.length = 0;

	// on first frame, there is no auto scroll as
	// we don't know what the scroll speed should be until
	// a single frame has passed
	advanceTimersToNextFrame();
	stepScrollBy();

	expect(ordered).toEqual([]);

	// Second frame: no auto scroll will occur as we have not registered "over element" overflow scrolling
	advanceTimersToNextFrame();
	stepScrollBy();

	expect(ordered).toEqual([]);
	ordered.length = 0;

	fireEvent.dragOver(document.body, {
		clientX:
			parentScrollContainer.getBoundingClientRect().left +
			parentScrollContainer.getBoundingClientRect().width,
		clientY: parentScrollContainer.getBoundingClientRect().bottom + 1,
	});
	unsetElementFromPoint();
	unsetElementFromPoint = setElementFromPoint(document.body);

	// expecting overflow auto scroll in next frame
	advanceTimersToNextFrame();
	stepScrollBy();

	expect(ordered).toEqual(['scroll event']);
	ordered.length = 0;

	isAutoScrollingAllowed = false;

	advanceTimersToNextFrame();
	stepScrollBy();

	expect(ordered).toEqual([]);

	// re-enabling
	isAutoScrollingAllowed = true;

	advanceTimersToNextFrame();
	stepScrollBy();

	expect(ordered).toEqual(['scroll event']);

	cleanup();
});

it('should allow earlier registrations to scroll when a later registration has canScroll: () => false', () => {
	const [child, parent, grandParent] = setupNestedScrollContainers([
		// child
		{ width: 10000, height: 10000 },
		// parent
		{ width: 5000, height: 5000 },
		// grandparent,
		{ width: 1000, height: 1000 },
	]);

	const ordered: string[] = [];
	let isParentScrollingAllowed: boolean = true;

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
		// Important for this test: grandParent is registered before parent
		// We are checking that blocking scrolling on `parent` does not stop `grandParent`
		// from scrolling.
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
			canScroll: () => isParentScrollingAllowed,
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
	parent.scrollTop = 60;
	// @ts-expect-error - TS18048 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
	grandParent.scrollTop = 120;

	// lifting the mid point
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

	fireEvent.dragOver(document.body, {
		// @ts-expect-error - TS18048 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
		clientX: grandParent.getBoundingClientRect().left + grandParent.getBoundingClientRect().width,
		// @ts-expect-error - TS18048 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
		clientY: grandParent.getBoundingClientRect().top - 1,
	});
	unsetElementFromPoint();
	unsetElementFromPoint = setElementFromPoint(document.body);

	// expecting to now scroll both
	advanceTimersToNextFrame();
	stepScrollBy();

	// grand parent will scroll first as it was registered first
	expect(ordered).toEqual(['grandParent:scroll', 'parent:scroll']);
	ordered.length = 0;

	isParentScrollingAllowed = false;

	advanceTimersToNextFrame();
	stepScrollBy();

	expect(ordered).toEqual(['grandParent:scroll']);

	cleanup();
});

it('should allow later registrations to scroll when an earlier registration has canScroll: () => false', () => {
	const [child, parent, grandParent] = setupNestedScrollContainers([
		// child
		{ width: 10000, height: 10000 },
		// parent
		{ width: 5000, height: 5000 },
		// grandparent,
		{ width: 1000, height: 1000 },
	]);

	const ordered: string[] = [];
	let isParentScrollingAllowed: boolean = true;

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
		// Important for this test: `parent` is registered before `grandParent`.
		// We are validating that blocking scrolling on `parent` should not stop
		// the scrolling of `grandParent`.
		unsafeOverflowAutoScrollForElements({
			// @ts-expect-error - TS2322 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
			element: parent,
			canScroll: () => isParentScrollingAllowed,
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
	parent.scrollTop = 60;
	// @ts-expect-error - TS18048 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
	grandParent.scrollTop = 120;

	// lifting the mid point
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

	fireEvent.dragOver(document.body, {
		// @ts-expect-error - TS18048 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
		clientX: grandParent.getBoundingClientRect().left + grandParent.getBoundingClientRect().width,
		// @ts-expect-error - TS18048 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
		clientY: grandParent.getBoundingClientRect().top - 1,
	});
	unsetElementFromPoint();
	unsetElementFromPoint = setElementFromPoint(document.body);

	// expecting to now scroll both
	advanceTimersToNextFrame();
	stepScrollBy();

	expect(ordered).toEqual(['parent:scroll', 'grandParent:scroll']);
	ordered.length = 0;

	isParentScrollingAllowed = false;

	advanceTimersToNextFrame();
	stepScrollBy();

	expect(ordered).toEqual(['grandParent:scroll']);

	cleanup();
});
