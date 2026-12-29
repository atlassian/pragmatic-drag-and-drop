import { fireEvent } from '@testing-library/dom';
import { bind } from 'bind-event-listener';

import {
	draggable,
	dropTargetForElements,
	monitorForElements,
} from '../../../src/adapter/element-adapter';
import { combine } from '../../../src/public-utils/combine';
import { appendToBody, getElements, reset, userEvent } from '../_util';

afterEach(reset);

function captureWindowErrors(): { errors: Error[]; cleanup: () => void } {
	const errors: Error[] = [];
	const cleanup = bind(window, {
		type: 'error',
		listener(event: ErrorEvent) {
			event.preventDefault();
			errors.push(event.error);
		},
	});
	return { errors, cleanup };
}

it('should recover lifecycle and allow subsequent drags if a draggable onDrop handler throws', () => {
	const [A, target] = getElements('div');
	const ordered: string[] = [];
	const { errors, cleanup: cleanupErrors } = captureWindowErrors();
	let shouldThrow = true;

	const cleanup = combine(
		cleanupErrors,
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(A, target),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: A,
			onDragStart: () => ordered.push('draggable:start'),
			onDrop: () => {
				ordered.push('draggable:drop');
				if (shouldThrow) {
					shouldThrow = false;
					throw new Error('consumer onDrop error');
				}
			},
		}),
		dropTargetForElements({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: target,
			onDrop: () => ordered.push('target:drop'),
		}),
	);

	// First drag throws during drop
	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.lift(A);
	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragEnter(target);
	expect(ordered).toEqual(['draggable:start']);
	ordered.length = 0;

	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.drop(target);

	expect(errors).toHaveLength(1);
	expect(errors[0]?.message).toBe('consumer onDrop error');
	ordered.length = 0;

	// Second drag must still be able to start and complete normally
	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.lift(A);
	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragEnter(target);
	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.drop(target);

	expect(ordered).toEqual(['draggable:start', 'draggable:drop', 'target:drop']);

	cleanup();
});

it('should recover lifecycle and clear monitor state if a monitor onDrop handler throws during cancel', () => {
	const [A] = getElements('div');
	const ordered: string[] = [];
	const { errors, cleanup: cleanupErrors } = captureWindowErrors();
	let shouldThrow = true;

	const cleanup = combine(
		cleanupErrors,
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(A),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: A,
		}),
		monitorForElements({
			onDragStart: () => ordered.push('monitor:start'),
			onDrop: () => {
				ordered.push('monitor:drop');
				if (shouldThrow) {
					shouldThrow = false;
					throw new Error('monitor onDrop error');
				}
			},
		}),
	);

	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.lift(A);
	expect(ordered).toEqual(['monitor:start']);
	ordered.length = 0;

	// Cancelling drag throws inside monitor onDrop
	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.cancel(A);

	expect(errors).toHaveLength(1);
	expect(errors[0]?.message).toBe('monitor onDrop error');
	ordered.length = 0;

	// Subsequent drag must start and complete cleanly
	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.lift(A);
	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.cancel(A);

	expect(ordered).toEqual(['monitor:start', 'monitor:drop']);

	cleanup();
});
