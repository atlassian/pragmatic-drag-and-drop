import { monitorForTextSelection } from '../../../../src/adapter/monitor-for-text-selection';
import { combine } from '../../../../src/public-utils/combine';
import { appendToBody, getElements, nativeDrag, reset, userEvent } from '../../_util';

afterEach(reset);

it('should not end an text selection drag when dragging out of the window', () => {
	const [paragraph] = getElements('p');
	// @ts-expect-error - TS18048 - Value may be undefined.
	paragraph.textContent = 'Hello world';
	const ordered: string[] = [];
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(paragraph),
		monitorForTextSelection({
			onDragStart() {
				ordered.push('monitor:start');
			},
			onDrop() {
				ordered.push('monitor:drop');
			},
		}),
	);

	// First enter event is into A
	nativeDrag.startTextSelectionDrag({
		// @ts-expect-error - TS2322 - Value may be undefined.
		element: paragraph,
	});

	expect(ordered).toEqual(['monitor:start']);
	ordered.length = 0;

	// leaving the window does not end the drag
	userEvent.leaveWindow();

	expect(ordered).toEqual([]);

	// finishing the drag with an explicit cancel
	userEvent.cancel();
	expect(ordered).toEqual(['monitor:drop']);

	cleanup();
});
