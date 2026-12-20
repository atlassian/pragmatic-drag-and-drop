import { fireEvent } from '@testing-library/dom';

import { dropTargetForTextSelection } from '../../../../src/adapter/drop-target-for-text-selection';
import { monitorForTextSelection } from '../../../../src/adapter/monitor-for-text-selection';
import { combine } from '../../../../src/public-utils/combine';
import { appendToBody, getBubbleOrderedTree, getElements, nativeDrag, reset } from '../../_util';

afterEach(reset);

test('nested drop targets should be supported', () => {
	const [B, A] = getBubbleOrderedTree();
	const [paragraph] = getElements('p');
	// @ts-expect-error - TS18048 - Value may be undefined.
	paragraph.textContent = 'Hello world';
	const ordered: string[] = [];

	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(A),
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(paragraph),
		monitorForTextSelection({
			onDragStart: () => ordered.push('monitor:start'),
			onDropTargetChange: () => ordered.push('monitor:change'),
			onDrag: () => ordered.push('monitor:drag'),
		}),
		dropTargetForTextSelection({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: A,
			onDragStart: () => ordered.push('a:start'),
			onDropTargetChange: () => ordered.push('a:change'),
			onDragEnter: () => ordered.push('a:enter'),
			onDragLeave: () => ordered.push('a:leave'),
			onDrag: () => ordered.push('a:drag'),
		}),
		dropTargetForTextSelection({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: B,
			onDragStart: () => ordered.push('b:start'),
			onDropTargetChange: () => ordered.push('b:change'),
			onDragEnter: () => ordered.push('b:enter'),
			onDragLeave: () => ordered.push('b:leave'),
			onDrag: () => ordered.push('b:drag'),
		}),
	);

	nativeDrag.startTextSelectionDrag({
		// @ts-expect-error - TS2322 - Value may be undefined.
		element: paragraph,
	});

	expect(ordered).toEqual(['monitor:start']);
	ordered.length = 0;

	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragOver(B);

	expect(ordered).toEqual(['b:change', 'b:enter', 'a:change', 'a:enter', 'monitor:change']);
	ordered.length = 0;

	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragOver(A);

	expect(ordered).toEqual(['b:change', 'b:leave', 'a:change', 'monitor:change']);

	cleanup();
});
