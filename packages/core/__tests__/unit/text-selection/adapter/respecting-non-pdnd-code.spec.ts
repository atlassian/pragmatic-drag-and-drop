import { createEvent, fireEvent } from '@testing-library/dom';
import { bind, bindAll } from 'bind-event-listener';

import { monitorForTextSelection } from '../../../../src/adapter/monitor-for-text-selection';
import { combine } from '../../../../src/public-utils/combine';
import { appendToBody, getElements, nativeDrag, reset } from '../../_util';

afterEach(reset);

it('should not start a drag if "dragstart" is cancelled', () => {
	const [paragraph] = getElements('p');
	// @ts-expect-error - TS18048 - Value may be undefined.
	paragraph.textContent = 'Text to be dragged';
	const ordered: string[] = [];

	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(paragraph),
		monitorForTextSelection({
			onDragStart: () => ordered.push('monitor:preview'),
		}),
		bind(window, {
			type: 'dragstart',
			listener: (event) => {
				ordered.push('cancelled');
				event.preventDefault();
			},
			// hit before our native adapter
			options: { capture: true },
		}),
	);

	nativeDrag.startTextSelectionDrag({
		// @ts-expect-error - TS2322 - Value may be undefined.
		element: paragraph,
	});

	expect(ordered).toEqual(['cancelled']);

	cleanup();
});

test('an unmanaged "drop" event should not be cancelled', () => {
	const [paragraph] = getElements('p');
	// @ts-expect-error - TS18048 - Value may be undefined.
	paragraph.textContent = 'Text to be dragged';
	const ordered: string[] = [];
	const [unmanagedDropTarget] = getElements('div');

	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(paragraph, unmanagedDropTarget),
		monitorForTextSelection({
			onDragStart: () => ordered.push('monitor:start'),
			onDrop: () => ordered.push('monitor:drop'),
		}),
		// @ts-expect-error - TS2345 - Value may be undefined.
		bindAll(unmanagedDropTarget, [
			{
				type: 'dragover',
				listener: (event) => {
					ordered.push('unmanaged:over');
					event.preventDefault();
				},
			},
			{
				type: 'dragenter',
				listener: (event) => {
					event.preventDefault();
					ordered.push('unmanaged:enter');
				},
			},
			{
				type: 'drop',
				listener: () => {
					ordered.push('unmanaged:drop');
				},
			},
		]),
	);

	nativeDrag.startTextSelectionDrag({
		// @ts-expect-error - TS2322 - Value may be undefined.
		element: paragraph,
	});

	expect(ordered).toEqual(['monitor:start']);
	ordered.length = 0;

	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragEnter(unmanagedDropTarget);

	expect(ordered).toEqual(['unmanaged:enter']);
	ordered.length = 0;

	// @ts-expect-error - TS2345 - Value may be undefined.
	const event = createEvent.drop(unmanagedDropTarget);
	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.drop(unmanagedDropTarget, event);

	// "drop" event not cancelled
	expect(event.defaultPrevented).toBe(false);
	expect(ordered).toEqual(['monitor:drop', 'unmanaged:drop']);

	cleanup();
});
