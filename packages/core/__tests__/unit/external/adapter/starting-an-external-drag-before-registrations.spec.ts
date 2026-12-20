import { fireEvent } from '@testing-library/dom';

import { dropTargetForExternal } from '../../../../src/adapter/drop-target-for-external';
import { monitorForExternal } from '../../../../src/adapter/monitor-for-external';
import type { CleanupFn } from '../../../../src/internal-types';
import { combine } from '../../../../src/public-utils/combine';
import { appendToBody, getElements, nativeDrag, reset } from '../../_util';

afterEach(reset);

it('should notify monitors and drop targets that are mounted during a drag', () => {
	const cleanups: CleanupFn[] = [];
	const ordered: string[] = [];
	const [X, A] = getElements('div');

	// @ts-expect-error - TS2345 - Value may be undefined.
	cleanups.push(appendToBody(X, A));

	nativeDrag.startExternal({
		items: [{ type: 'text/plain', data: 'hello world' }],
	});

	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragEnter(A);
	expect(ordered).toEqual([]);

	cleanups.push(
		combine(
			dropTargetForExternal({
				// @ts-expect-error - TS2322 - Value may be undefined.
				element: A,
				onDragEnter: () => ordered.push('A:enter'),
				onDragLeave: () => ordered.push('A:leave'),
			}),
			dropTargetForExternal({
				// @ts-expect-error - TS2322 - Value may be undefined.
				element: X,
				onDragEnter: () => ordered.push('X:enter'),
				onDragLeave: () => ordered.push('X:leave'),
			}),
			monitorForExternal({
				onDropTargetChange: () => ordered.push('monitor:change'),
			}),
		),
	);
	expect(ordered).toEqual([]);

	// complete a little movement over A
	// now "over A" according to the system
	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragOver(A);
	// @ts-expect-error: raf types
	requestAnimationFrame.step();

	expect(ordered).toEqual(['A:enter', 'monitor:change']);
	ordered.length = 0;

	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragEnter(X);

	expect(ordered).toEqual(['A:leave', 'X:enter', 'monitor:change']);

	cleanups.forEach((fn) => fn());
});
