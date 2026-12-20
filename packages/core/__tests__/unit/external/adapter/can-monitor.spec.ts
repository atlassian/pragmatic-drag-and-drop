import { fireEvent } from '@testing-library/dom';

import { dropTargetForExternal } from '../../../../src/adapter/drop-target-for-external';
import { monitorForExternal } from '../../../../src/adapter/monitor-for-external';
import { combine } from '../../../../src/public-utils/combine';
import { appendToBody, getElements, nativeDrag, reset } from '../../_util';

afterEach(reset);

// Skipping as tests timing out due to open handles (#hot-112198)
test.skip('monitor adding during the "drop" event should get the original items (empty) for canMonitor() and not the populated items', () => {
	const [A] = getElements('div');
	const ordered: string[] = [];

	const cleanup1 = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(A),
		monitorForExternal({
			onDragStart: () => ordered.push('monitor1:start'),
			onDrag: () => ordered.push('monitor1:drag'),
			onDropTargetChange: () => ordered.push('monitor1:change'),
			onDrop: () => ordered.push('monitor1:drop'),
		}),
		dropTargetForExternal({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: A,
			onDrag: () => ordered.push('a:drag'),
			onDragEnter: () => ordered.push('a:enter'),
			onDropTargetChange: () => ordered.push('a:change'),
			onDrop: () => ordered.push('a:drop'),
		}),
	);

	// entering body
	nativeDrag.startExternal({
		items: [{ data: 'Hello', type: 'text/plain' }],
	});
	expect(ordered).toEqual(['monitor1:start']);
	ordered.length = 0;

	// entering A
	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragEnter(A);
	expect(ordered).toEqual(['a:change', 'a:enter', 'monitor1:change']);
	ordered.length = 0;

	const itemsToCanMonitor: DataTransferItem[] = [];
	const actualDropItems: DataTransferItem[] = [];

	const cleanup2 = monitorForExternal({
		canMonitor: (args) => {
			itemsToCanMonitor.push(...args.source.items);
			return true;
		},
		onDrop: (args) => {
			ordered.push('monitor2:drop');
			actualDropItems.push(...args.source.items);
		},
	});

	// dropping
	nativeDrag.drop({
		items: [{ data: 'Hello', type: 'text/plain' }],
		target: A,
	});

	expect(ordered).toEqual(['a:drop', 'monitor1:drop', 'monitor2:drop']);
	expect(itemsToCanMonitor).toEqual([]);
	expect(actualDropItems.length).toBe(1);

	cleanup1();
	cleanup2();
});
