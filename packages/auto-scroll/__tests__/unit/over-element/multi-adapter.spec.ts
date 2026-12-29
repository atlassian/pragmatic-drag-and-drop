import { bind } from 'bind-event-listener';

import {
	draggable,
	dropTargetForElements,
} from '@atlaskit/pragmatic-drag-and-drop/adapter/element-adapter';
import { combine } from '@atlaskit/pragmatic-drag-and-drop/utils/combine';

import { autoScrollForElements } from '../../../src/entry-point/element';
import { autoScrollForExternal } from '../../../src/entry-point/external';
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

jest.useFakeTimers();
setStartSystemTime();

beforeEach(reset);

it('should keep element auto-scrolling working after cleaning up external auto-scroll on the same element', () => {
	const { child, parentScrollContainer } = setupBasicScrollContainer();
	const ordered: string[] = [];

	const cleanupElementAutoScroll = autoScrollForElements({
		element: parentScrollContainer,
	});
	const cleanupExternalAutoScroll = autoScrollForExternal({
		element: parentScrollContainer,
	});

	// Cleaning up external auto-scroll must not remove the attribute needed by element auto-scroll
	cleanupExternalAutoScroll();

	const cleanup = combine(
		cleanupElementAutoScroll,
		appendToBody(parentScrollContainer),
		draggable({ element: child }),
		dropTargetForElements({ element: child }),
		setElementFromPoint(child),
		bind(parentScrollContainer, {
			type: 'scroll',
			listener: () => ordered.push('scroll'),
		}),
	);

	parentScrollContainer.scrollTop = 500;
	parentScrollContainer.scrollLeft = 500;

	userEvent.lift(child, { clientX: 1, clientY: 1 });

	advanceTimersToNextFrame();
	stepScrollBy();
	expect(ordered).toEqual([]);

	advanceTimersToNextFrame();
	stepScrollBy();
	expect(ordered).toEqual(['scroll']);

	cleanup();
});

it('should continue searching ancestors when an inner element is registered with a different adapter', () => {
	const [child, inner, outer] = setupNestedScrollContainers([
		{ width: 10000, height: 10000 },
		{ width: 2000, height: 2000 },
		{ width: 1000, height: 1000 },
	]);
	const ordered: string[] = [];

	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(outer),
		// @ts-expect-error - TS2322 - Value may be undefined.
		draggable({ element: child }),
		// @ts-expect-error - TS2322 - Value may be undefined.
		dropTargetForElements({ element: child }),
		// Inner is registered ONLY for external drags
		// @ts-expect-error - TS2322 - Value may be undefined.
		autoScrollForExternal({ element: inner }),
		// Outer is registered for element drags
		// @ts-expect-error - TS2322 - Value may be undefined.
		autoScrollForElements({ element: outer }),
		// @ts-expect-error - TS2345 - Value may be undefined.
		setElementFromPoint(child),
		// @ts-expect-error - TS2345 - Value may be undefined.
		bind(outer, {
			type: 'scroll',
			listener: () => ordered.push('outer:scroll'),
		}),
	);

	// @ts-expect-error - TS18048 - Value may be undefined.
	outer.scrollTop = 500;
	// @ts-expect-error - TS18048 - Value may be undefined.
	outer.scrollLeft = 500;

	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.lift(child, { clientX: 1, clientY: 1 });

	advanceTimersToNextFrame();
	stepScrollBy();
	expect(ordered).toEqual([]);

	advanceTimersToNextFrame();
	stepScrollBy();
	expect(ordered).toEqual(['outer:scroll']);

	cleanup();
});

it('should not clobber a newer registration on the same element when an older cleanup runs', () => {
	const { child, parentScrollContainer } = setupBasicScrollContainer();
	const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
	const ordered: string[] = [];

	const cleanupFirst = autoScrollForElements({
		element: parentScrollContainer,
	});
	const cleanupSecond = autoScrollForElements({
		element: parentScrollContainer,
	});

	// Running the first cleanup after a newer registration must leave the second active
	cleanupFirst();
	warnSpy.mockRestore();

	const cleanup = combine(
		cleanupSecond,
		appendToBody(parentScrollContainer),
		draggable({ element: child }),
		dropTargetForElements({ element: child }),
		setElementFromPoint(child),
		bind(parentScrollContainer, {
			type: 'scroll',
			listener: () => ordered.push('scroll'),
		}),
	);

	parentScrollContainer.scrollTop = 500;
	parentScrollContainer.scrollLeft = 500;

	userEvent.lift(child, { clientX: 1, clientY: 1 });

	advanceTimersToNextFrame();
	stepScrollBy();
	expect(ordered).toEqual([]);

	advanceTimersToNextFrame();
	stepScrollBy();
	expect(ordered).toEqual(['scroll']);

	cleanup();
});
