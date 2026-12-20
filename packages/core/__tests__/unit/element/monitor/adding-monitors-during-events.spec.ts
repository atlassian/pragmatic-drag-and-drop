import { fireEvent } from '@testing-library/dom';

import { draggable, monitorForElements } from '../../../../src/adapter/element-adapter';
import type { CleanupFn } from '../../../../src/internal-types';
import { combine } from '../../../../src/public-utils/combine';
import { appendToBody, getElements, reset } from '../../_util';

afterEach(reset);

it('should not call a new monitor for an active event', () => {
	const ordered: string[] = [];
	const [A] = getElements('div');

	const cleanups: CleanupFn[] = [];
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(A),
		// @ts-expect-error - TS2322 - Value may be undefined.
		draggable({ element: A }),
		monitorForElements({
			onGenerateDragPreview: () => {
				ordered.push('first:preview');
				const cleanupSecond = monitorForElements({
					onGenerateDragPreview: () => {
						ordered.push('second:preview');
					},
					// the monitor will be called for the next event
					onDragStart: () => {
						ordered.push('second:start');
					},
				});
				cleanups.push(cleanupSecond);
			},
			onDragStart: () => ordered.push('first:start'),
		}),
	);
	cleanups.push(cleanup);

	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragStart(A);

	expect(ordered).toEqual(['first:preview']);
	ordered.length = 0;

	// @ts-ignore
	requestAnimationFrame.step();

	expect(ordered).toEqual(['first:start', 'second:start']);
	ordered.length = 0;

	// finishing the first drag
	fireEvent.dragEnd(window);

	// starting another drag
	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragStart(A);

	// on the next drag, the new monitor has it's `onGenerateDragPreview` function called
	expect(ordered).toEqual(['first:preview', 'second:preview']);

	cleanups.forEach((fn) => fn());
});
