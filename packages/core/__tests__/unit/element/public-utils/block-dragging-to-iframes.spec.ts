import { fireEvent } from '@testing-library/dom';

import { skipAutoA11yFile } from '@atlassian/a11y-jest-testing/skip-file-decorator';

import { draggable, dropTargetForElements } from '../../../../src/adapter/element-adapter';
import type { CleanupFn } from '../../../../src/internal-types';
import { combine } from '../../../../src/public-utils/combine';
import { blockDraggingToIFrames } from '../../../../src/public-utils/element/block-dragging-to-iframes';
import { appendToBody, getElements, reset, userEvent } from '../../_util';

// This file exposes one or more accessibility violations. Testing is currently skipped but violations need to
// be fixed in a timely manner or result in escalation. Once all violations have been fixed, you can remove
// the next line and associated import. For more information, see go/afm-a11y-tooling:jest
skipAutoA11yFile();

afterEach(reset);

function isPointerEventsBlocked(iframe: HTMLIFrameElement): boolean {
	return (
		iframe.style.getPropertyValue('pointer-events') === 'none' &&
		iframe.style.getPropertyPriority('pointer-events') === 'important'
	);
}

it('should block dragging to iframes during a drag', () => {
	const [iframe] = getElements('iframe');
	const [element] = getElements('div');
	const ordered: string[] = [];
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(iframe, element),
		// @ts-expect-error - TS2322 - Value may be undefined.
		blockDraggingToIFrames({ element }),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element,
			onGenerateDragPreview: () => ordered.push('preview'),
			onDragStart: () => ordered.push('start'),
			onDrop: () => ordered.push('drop'),
		}),
	);

	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragStart(element);

	expect(ordered).toEqual(['preview']);
	ordered.length = 0;
	// @ts-expect-error - TS2345 - Value may be undefined.
	expect(isPointerEventsBlocked(iframe)).toBe(true);

	// finish the lift

	// @ts-expect-error
	requestAnimationFrame.step();
	expect(ordered).toEqual(['start']);
	ordered.length = 0;
	// @ts-expect-error - TS2345 - Value may be undefined.
	expect(isPointerEventsBlocked(iframe)).toBe(true);

	// end the drag
	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragEnd(element);

	expect(ordered).toEqual(['drop']);
	ordered.length = 0;
	// @ts-expect-error - TS2345 - Value may be undefined.
	expect(isPointerEventsBlocked(iframe)).toBe(false);

	cleanup();
});

it('should block dragging to iframes even if unregistered during a drag', () => {
	const [iframe] = getElements('iframe');
	const [element, A] = getElements('div');
	const ordered: string[] = [];
	// @ts-expect-error - TS2322 - Value may be undefined.
	const unregister = blockDraggingToIFrames({ element });
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(iframe, element, A),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element,
			onGenerateDragPreview: () => ordered.push('preview'),
			onDragStart: () => ordered.push('start'),
			onDropTargetChange: () => ordered.push('change'),
			onDrop: () => ordered.push('drop'),
		}),
		dropTargetForElements({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: A,
		}),
	);

	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.lift(element);

	expect(ordered).toEqual(['preview', 'start']);
	ordered.length = 0;
	// @ts-expect-error - TS2345 - Value may be undefined.
	expect(isPointerEventsBlocked(iframe)).toBe(true);

	unregister();

	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragEnter(A);
	expect(ordered).toEqual(['change']);
	ordered.length = 0;
	// @ts-expect-error - TS2345 - Value may be undefined.
	expect(isPointerEventsBlocked(iframe)).toBe(true);

	// end the drag
	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.drop(element);

	expect(ordered).toEqual(['drop']);
	ordered.length = 0;
	// @ts-expect-error - TS2345 - Value may be undefined.
	expect(isPointerEventsBlocked(iframe)).toBe(false);

	cleanup();
});

it('should block dragging to iframes [multiple registrations]', () => {
	const [iframe] = getElements('iframe');
	const [element] = getElements('div');
	const ordered: string[] = [];
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(iframe, element),
		// @ts-expect-error - TS2322 - Value may be undefined.
		blockDraggingToIFrames({ element }),
		// @ts-expect-error - TS2322 - Value may be undefined.
		blockDraggingToIFrames({ element }),
		// @ts-expect-error - TS2322 - Value may be undefined.
		blockDraggingToIFrames({ element }),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element,
			onGenerateDragPreview: () => ordered.push('preview'),
			onDragStart: () => ordered.push('start'),
			onDrop: () => ordered.push('drop'),
		}),
	);

	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.lift(element);

	expect(ordered).toEqual(['preview', 'start']);
	ordered.length = 0;
	// @ts-expect-error - TS2345 - Value may be undefined.
	expect(isPointerEventsBlocked(iframe)).toBe(true);

	// end the drag
	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragEnd(element);

	expect(ordered).toEqual(['drop']);
	ordered.length = 0;
	// @ts-expect-error - TS2345 - Value may be undefined.
	expect(isPointerEventsBlocked(iframe)).toBe(false);

	cleanup();
});

it('should not block when there are no more registrations', () => {
	const [iframe] = getElements('iframe');
	const [element] = getElements('div');
	const ordered: string[] = [];
	// @ts-expect-error - TS2322 - Value may be undefined.
	const unregister = blockDraggingToIFrames({ element });
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(iframe, element),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element,
			onGenerateDragPreview: () => ordered.push('preview'),
			onDragStart: () => ordered.push('start'),
			onDrop: () => ordered.push('drop'),
		}),
	);

	// first interaction: expecting to be blocked

	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.lift(element);

	expect(ordered).toEqual(['preview', 'start']);
	ordered.length = 0;
	// @ts-expect-error - TS2345 - Value may be undefined.
	expect(isPointerEventsBlocked(iframe)).toBe(true);

	// end the drag
	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragEnd(element);

	expect(ordered).toEqual(['drop']);
	ordered.length = 0;
	// @ts-expect-error - TS2345 - Value may be undefined.
	expect(isPointerEventsBlocked(iframe)).toBe(false);

	// first interaction: no more blocking as fix is unregistered
	unregister();

	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.lift(element);

	expect(ordered).toEqual(['preview', 'start']);
	ordered.length = 0;
	// @ts-expect-error - TS2345 - Value may be undefined.
	expect(isPointerEventsBlocked(iframe)).toBe(false);

	// end the drag
	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragEnd(element);

	expect(ordered).toEqual(['drop']);
	ordered.length = 0;
	// @ts-expect-error - TS2345 - Value may be undefined.
	expect(isPointerEventsBlocked(iframe)).toBe(false);

	cleanup();
});

it('should not block dragging to iframes mounted during a drag', () => {
	const [iframe] = getElements('iframe');
	const [element, A] = getElements('div');
	const ordered: string[] = [];
	const cleanups: CleanupFn[] = [
		combine(
			// @ts-expect-error - TS2345 - Value may be undefined.
			appendToBody(iframe, element, A),
			// @ts-expect-error - TS2322 - Value may be undefined.
			blockDraggingToIFrames({ element }),
			draggable({
				// @ts-expect-error - TS2322 - Value may be undefined.
				element,
				onGenerateDragPreview: () => ordered.push('preview'),
				onDragStart: () => ordered.push('start'),
				onDrop: () => ordered.push('drop'),
				onDropTargetChange: () => ordered.push('change'),
			}),
			dropTargetForElements({
				// @ts-expect-error - TS2322 - Value may be undefined.
				element: A,
			}),
		),
	];

	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.lift(element);

	expect(ordered).toEqual(['preview', 'start']);
	ordered.length = 0;
	// @ts-expect-error - TS2345 - Value may be undefined.
	expect(isPointerEventsBlocked(iframe)).toBe(true);

	// Adding a new iframe.
	// Expecting pointer events won't be added during this drag.
	const [addedIframe] = getElements('iframe');
	// @ts-expect-error - TS2345 - Value may be undefined.
	cleanups.push(appendToBody(addedIframe));

	// [] -> [A]
	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragEnter(A);

	expect(ordered).toEqual(['change']);
	ordered.length = 0;
	// @ts-expect-error - TS2345 - Value may be undefined.
	expect(isPointerEventsBlocked(addedIframe)).toBe(false);
	// @ts-expect-error - TS2345 - Value may be undefined.
	expect(isPointerEventsBlocked(iframe)).toBe(true);

	// end the drag
	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.drop(A);

	expect(ordered).toEqual(['drop']);
	ordered.length = 0;
	// @ts-expect-error - TS2345 - Value may be undefined.
	expect(isPointerEventsBlocked(iframe)).toBe(false);
	// @ts-expect-error - TS2345 - Value may be undefined.
	expect(isPointerEventsBlocked(addedIframe)).toBe(false);

	combine(...cleanups)();
});

it('should only block dragging for the provided element', () => {
	const [iframe] = getElements('iframe');
	const [first, second] = getElements('div');
	const ordered: string[] = [];
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(iframe, first),
		// @ts-expect-error - TS2322 - Value may be undefined.
		blockDraggingToIFrames({ element: second }),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: first,
			onGenerateDragPreview: () => ordered.push('first:preview'),
			onDragStart: () => ordered.push('first:start'),
			onDrop: () => ordered.push('first:drop'),
		}),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: second,
			onGenerateDragPreview: () => ordered.push('second:preview'),
			onDragStart: () => ordered.push('second:start'),
			onDrop: () => ordered.push('second:drop'),
		}),
	);

	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.lift(first);

	expect(ordered).toEqual(['first:preview', 'first:start']);
	ordered.length = 0;
	// @ts-expect-error - TS2345 - Value may be undefined.
	expect(isPointerEventsBlocked(iframe)).toBe(false);

	// end the drag
	userEvent.cancel();

	expect(ordered).toEqual(['first:drop']);
	ordered.length = 0;
	// @ts-expect-error - TS2345 - Value may be undefined.
	expect(isPointerEventsBlocked(iframe)).toBe(false);

	cleanup();
});
