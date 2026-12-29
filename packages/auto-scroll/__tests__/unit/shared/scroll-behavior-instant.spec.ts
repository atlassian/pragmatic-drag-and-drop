import {
	draggable,
	dropTargetForElements,
} from '@atlaskit/pragmatic-drag-and-drop/adapter/element-adapter';
import { combine } from '@atlaskit/pragmatic-drag-and-drop/utils/combine';

import {
	autoScrollForElements,
	autoScrollWindowForElements,
} from '../../../src/entry-point/element';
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

it('should pass behavior: "instant" to scrollBy for over-element auto-scroll', () => {
	const { child, parentScrollContainer } = setupBasicScrollContainer();
	const scrollBySpy = jest.spyOn(parentScrollContainer, 'scrollBy');

	const cleanup = combine(
		appendToBody(parentScrollContainer),
		draggable({ element: child }),
		dropTargetForElements({ element: child }),
		autoScrollForElements({ element: parentScrollContainer }),
		setElementFromPoint(child),
	);

	parentScrollContainer.scrollTop = 500;
	parentScrollContainer.scrollLeft = 500;

	userEvent.lift(child, { clientX: 1, clientY: 1 });

	advanceTimersToNextFrame();
	stepScrollBy();

	advanceTimersToNextFrame();
	stepScrollBy();

	expect(scrollBySpy).toHaveBeenCalledWith(
		expect.objectContaining({
			behavior: 'instant',
		}),
	);

	scrollBySpy.mockRestore();
	cleanup();
});

it('should pass behavior: "instant" to scrollBy for window auto-scroll', () => {
	const [element] = getBubbleOrderedTree();
	const originalScrollHeight = Object.getOwnPropertyDescriptor(
		document.documentElement,
		'scrollHeight',
	);
	Object.defineProperty(document.documentElement, 'scrollHeight', {
		value: document.documentElement.clientHeight * 10,
		configurable: true,
		writable: true,
	});
	document.documentElement.scrollTop = 500;

	const scrollBySpy = jest.spyOn(document.documentElement, 'scrollBy');

	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(element),
		// @ts-expect-error - TS2322 - Value may be undefined.
		draggable({ element }),
		// @ts-expect-error - TS2322 - Value may be undefined.
		dropTargetForElements({ element }),
		autoScrollWindowForElements(),
		// @ts-expect-error - TS2345 - Value may be undefined.
		setElementFromPoint(element),
	);

	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.lift(element, { clientX: 500, clientY: 1 });

	advanceTimersToNextFrame();
	stepScrollBy();

	advanceTimersToNextFrame();
	stepScrollBy();

	expect(scrollBySpy).toHaveBeenCalledWith(
		expect.objectContaining({
			behavior: 'instant',
		}),
	);

	scrollBySpy.mockRestore();
	cleanup();
	if (originalScrollHeight) {
		Object.defineProperty(document.documentElement, 'scrollHeight', originalScrollHeight);
	}
});

it('should pass behavior: "instant" to scrollBy for unsafe-overflow auto-scroll', () => {
	const { child, parentScrollContainer } = setupBasicScrollContainer();
	const [outside] = getBubbleOrderedTree();
	const scrollBySpy = jest.spyOn(parentScrollContainer, 'scrollBy');

	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(parentScrollContainer, outside),
		draggable({ element: child }),
		dropTargetForElements({ element: child }),
		unsafeOverflowAutoScrollForElements({
			element: parentScrollContainer,
			getOverflow: () => ({
				forTopEdge: { top: 100, left: 0, right: 0 },
			}),
		}),
		// @ts-expect-error - TS2345 - Value may be undefined.
		setElementFromPoint(outside),
	);

	parentScrollContainer.scrollTop = 500;

	userEvent.lift(child, { clientX: 500, clientY: -10 });

	advanceTimersToNextFrame();
	stepScrollBy();

	advanceTimersToNextFrame();
	stepScrollBy();

	expect(scrollBySpy).toHaveBeenCalledWith(
		expect.objectContaining({
			behavior: 'instant',
		}),
	);

	scrollBySpy.mockRestore();
	cleanup();
});
