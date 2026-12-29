import { draggable } from '@atlaskit/pragmatic-drag-and-drop/adapter/element-adapter';
import { combine } from '@atlaskit/pragmatic-drag-and-drop/utils/combine';

import { unsafeOverflowAutoScrollForElements } from '../../../src/entry-point/unsafe-overflow/element';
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

it('should not delete a newer unsafeOverflowAutoScroll registration when a stale cleanup runs', () => {
	const { child, parentScrollContainer } = setupBasicScrollContainer();

	const firstCleanup = unsafeOverflowAutoScrollForElements({
		element: parentScrollContainer,
		getOverflow: () => ({
			forBottomEdge: { bottom: 500, left: 0, right: 0 },
		}),
	});

	const secondCleanup = unsafeOverflowAutoScrollForElements({
		element: parentScrollContainer,
		getOverflow: () => ({
			forBottomEdge: { bottom: 500, left: 0, right: 0 },
		}),
	});

	// Running the stale first cleanup must not remove the second registration
	firstCleanup();
	// Calling firstCleanup again should also be a safe no-op
	firstCleanup();

	const cleanup = combine(
		appendToBody(parentScrollContainer),
		draggable({
			element: child,
		}),
		setElementFromPoint(document.body),
		secondCleanup,
	);

	const rect = parentScrollContainer.getBoundingClientRect();
	userEvent.lift(child, {
		clientX: rect.left + rect.width / 2,
		clientY: rect.bottom + 50,
	});

	advanceTimersToNextFrame();

	const before = parentScrollContainer.scrollTop;
	advanceTimersToNextFrame();
	stepScrollBy();
	const after = parentScrollContainer.scrollTop;

	expect(after).toBeGreaterThan(before);

	cleanup();
});
