import { bind } from 'bind-event-listener';

import {
	draggable,
	dropTargetForElements,
} from '@atlaskit/pragmatic-drag-and-drop/adapter/element-adapter';
import { combine } from '@atlaskit/pragmatic-drag-and-drop/utils/combine';

import { unsafeOverflowAutoScrollForElements } from '../../../src/entry-point/unsafe-overflow/element';
import {
	advanceTimersToNextFrame,
	appendToBody,
	getBubbleOrderedTree,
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

it('should not scroll on unconfigured edges when covered by a non-descendant overlay', () => {
	const { child, parentScrollContainer } = setupBasicScrollContainer();
	const [overlay] = getBubbleOrderedTree();
	const ordered: string[] = [];

	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(parentScrollContainer, overlay),
		draggable({ element: child }),
		dropTargetForElements({ element: child }),
		unsafeOverflowAutoScrollForElements({
			element: parentScrollContainer,
			// Explicitly opt into ONLY the right edge
			getOverflow: () => ({
				forRightEdge: { right: 100 },
			}),
		}),
		// Pointer is over a non-descendant overlay covering the top-center of parentScrollContainer
		// @ts-expect-error - TS2345 - Value may be undefined.
		setElementFromPoint(overlay),
		bind(parentScrollContainer, {
			type: 'scroll',
			listener: () => ordered.push('scroll'),
		}),
	);

	parentScrollContainer.scrollTop = 500;
	parentScrollContainer.scrollLeft = 500;

	// Pointer is at the top edge (x: 500, y: 10) — top edge is NOT configured
	userEvent.lift(child, { clientX: 500, clientY: 10 });

	advanceTimersToNextFrame();
	stepScrollBy();

	advanceTimersToNextFrame();
	stepScrollBy();

	expect(ordered).toEqual([]);
	expect(parentScrollContainer.scrollTop).toBe(500);

	cleanup();
});
