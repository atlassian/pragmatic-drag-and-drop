import { fireEvent } from '@testing-library/dom';

import {
	draggable,
	dropTargetForElements,
	type ElementMonitorGetFeedbackArgs,
	monitorForElements,
} from '../../../../src/adapter/element-adapter';
import { combine } from '../../../../src/public-utils/combine';
import { appendToBody, getDefaultInput, getElements, reset, userEvent } from '../../_util';

afterEach(reset);

it('should publish events on active monitors during a drag', () => {
	const draggableEl = document.createElement('div');
	const ordered: string[] = [];

	const cleanup = combine(
		appendToBody(draggableEl),
		draggable({ element: draggableEl }),
		monitorForElements({
			canMonitor: () => true,
			onGenerateDragPreview: () => ordered.push('monitor1'),
		}),
		monitorForElements({
			canMonitor: () => false,
			onGenerateDragPreview: () => ordered.push('monitor2'),
		}),
	);

	fireEvent.dragStart(draggableEl);

	expect(ordered).toEqual(['monitor1']);

	cleanup();
});

it('should allow monitors to be added during a drag', () => {
	const [A] = getElements('div');
	const ordered: string[] = [];
	const cleanupA = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(A),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: A,
			onGenerateDragPreview: () => ordered.push('a:preview'),
			onDragStart: () => ordered.push('a:start'),
			onDrag: () => ordered.push('a:drag'),
			onDropTargetChange: () => ordered.push('a:change'),
			onDrop: () => ordered.push('a:drop'),
		}),
		// @ts-expect-error - TS2322 - Value may be undefined.
		dropTargetForElements({ element: A }),
	);

	// lifting in [A]
	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.lift(A);
	expect(ordered).toEqual(['a:preview', 'a:start']);
	ordered.length = 0;

	// now adding monitor
	const cleanupMonitor = monitorForElements({
		onGenerateDragPreview: () => ordered.push('monitor:preview'),
		onDragStart: () => ordered.push('monitor:start'),
		onDrag: () => ordered.push('monitor:drag'),
		onDropTargetChange: () => ordered.push('monitor:change'),
		onDrop: () => ordered.push('monitor:drop'),
	});

	// [A] -> []
	fireEvent.dragEnter(document.body);
	expect(ordered).toEqual(['a:change', 'monitor:change']);
	ordered.length = 0;

	// dragging over []
	fireEvent.dragOver(document.body);
	// @ts-expect-error
	requestAnimationFrame.step();
	expect(ordered).toEqual(['a:drag', 'monitor:drag']);
	ordered.length = 0;

	// cancel
	fireEvent.dragEnd(document.body);
	expect(ordered).toEqual(['a:drop', 'monitor:drop']);
	ordered.length = 0;

	cleanupA();
	cleanupMonitor();
});

it('should allow monitors to be removed during a drag', () => {
	const [A] = getElements('div');
	const ordered: string[] = [];

	const cleanupA = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(A),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: A,
			onGenerateDragPreview: () => ordered.push('a:preview'),
			onDragStart: () => ordered.push('a:start'),
			onDrag: () => ordered.push('a:drag'),
			onDropTargetChange: () => ordered.push('a:change'),
			onDrop: () => ordered.push('a:drop'),
		}),
		// @ts-expect-error - TS2322 - Value may be undefined.
		dropTargetForElements({ element: A }),
	);
	const cleanupMonitor = monitorForElements({
		onGenerateDragPreview: () => ordered.push('monitor:preview'),
		onDragStart: () => ordered.push('monitor:start'),
		onDrag: () => ordered.push('monitor:drag'),
		onDropTargetChange: () => ordered.push('monitor:change'),
		onDrop: () => ordered.push('monitor:drop'),
	});

	// lifting in [A]
	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.lift(A);
	expect(ordered).toEqual(['a:preview', 'monitor:preview', 'a:start', 'monitor:start']);
	ordered.length = 0;

	// now removing monitor
	// no more events published to the monitor
	cleanupMonitor();

	// [A] -> []
	fireEvent.dragEnter(document.body);
	expect(ordered).toEqual(['a:change']);
	ordered.length = 0;

	// dragging over []
	fireEvent.dragOver(document.body);
	// @ts-expect-error
	requestAnimationFrame.step();
	expect(ordered).toEqual(['a:drag']);
	ordered.length = 0;

	// cancel
	fireEvent.dragEnd(document.body);
	expect(ordered).toEqual(['a:drop']);
	ordered.length = 0;

	cleanupA();
	cleanupMonitor();
});

it('should only call canMonitor() at the start of a drag for mounted monitors', () => {
	const [A] = getElements('div');
	const ordered: string[] = [];
	const canMonitor = jest.fn(() => true);

	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(A),
		// @ts-expect-error - TS2322 - Value may be undefined.
		draggable({ element: A }),
		// @ts-expect-error - TS2322 - Value may be undefined.
		dropTargetForElements({ element: A }),
		monitorForElements({
			canMonitor: canMonitor,
			onGenerateDragPreview: () => ordered.push('monitor:preview'),
			onDragStart: () => ordered.push('monitor:start'),
			onDrag: () => ordered.push('monitor:drag'),
			onDropTargetChange: () => ordered.push('monitor:change'),
			onDrop: () => ordered.push('monitor:drop'),
		}),
	);

	// doing a few drag operations to see that `canMonitor` is only called once per operation
	for (let i = 0; i < 5; i++) {
		// lifting in [A]
		expect(canMonitor).toHaveBeenCalledTimes(0);
		// @ts-expect-error - TS2345 - Value may be undefined.
		fireEvent.dragStart(A);
		expect(canMonitor).toHaveBeenCalledTimes(1);
		canMonitor.mockClear();
		expect(ordered).toEqual(['monitor:preview']);
		ordered.length = 0;

		// finish lift
		// @ts-expect-error
		requestAnimationFrame.step();
		expect(ordered).toEqual(['monitor:start']);
		ordered.length = 0;

		// [A] -> []
		fireEvent.dragEnter(document.body);
		expect(ordered).toEqual(['monitor:change']);
		ordered.length = 0;

		// dragging over []
		fireEvent.dragOver(document.body);
		// @ts-expect-error
		requestAnimationFrame.step();
		expect(ordered).toEqual(['monitor:drag']);
		ordered.length = 0;

		// cancel
		fireEvent.dragEnd(document.body);
		expect(ordered).toEqual(['monitor:drop']);
		ordered.length = 0;

		expect(canMonitor).toHaveBeenCalledTimes(0);
	}

	cleanup();
});

it('should allow canMonitor() to return different results between drags', () => {
	const [A] = getElements('div');
	const ordered: string[] = [];
	let canMonitor: boolean = false;

	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(A),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: A,
			onGenerateDragPreview: () => ordered.push('draggable:preview'),
			onDrop: () => ordered.push('draggable:drop'),
		}),
		// @ts-expect-error - TS2322 - Value may be undefined.
		dropTargetForElements({ element: A }),
		monitorForElements({
			canMonitor: () => canMonitor,
			onGenerateDragPreview: () => ordered.push('monitor:preview'),
			onDrop: () => ordered.push('monitor:drop'),
		}),
	);

	// drag1: lifting in [A]
	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragStart(A);
	expect(ordered).toEqual(['draggable:preview']);
	ordered.length = 0;

	// finishing drag1
	fireEvent.dragEnd(window);
	expect(ordered).toEqual(['draggable:drop']);
	ordered.length = 0;

	// drag2: lifting in [A] again, but allowing monitoring this time
	canMonitor = true;
	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragStart(A);
	expect(ordered).toEqual(['draggable:preview', 'monitor:preview']);
	ordered.length = 0;

	// finishing drag1
	fireEvent.dragEnd(window);
	expect(ordered).toEqual(['draggable:drop', 'monitor:drop']);

	cleanup();
});

it('should not publish events to a monitor if it is added during an active event and removed before the next event', () => {
	const [A] = getElements('div');
	const ordered: string[] = [];
	let cleanupMonitor: () => void = () => {};

	const cleanupA = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(A),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: A,
			onDragStart: () => {
				ordered.push('draggable:start');
			},
			onDrop: () => ordered.push('draggable:drop'),
		}),
		monitorForElements({
			onDragStart: () => {
				ordered.push('monitor(a):start');
				cleanupMonitor = monitorForElements({
					// won't be called for this event
					onDragStart: () => ordered.push('monitor(b):start'),
					onDrop: () => ordered.push('monitor(b):drop'),
				});
			},
			onDrop: () => ordered.push('monitor(a):drop'),
		}),
		// @ts-expect-error - TS2322 - Value may be undefined.
		dropTargetForElements({ element: A }),
	);

	// lifting in [A] which will add a monitor during the event
	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.lift(A);
	expect(ordered).toEqual(['draggable:start', 'monitor(a):start']);
	ordered.length = 0;

	// now removing monitor before the next event
	cleanupMonitor();

	// cancel
	fireEvent.dragEnd(document.body);
	expect(ordered).toEqual(['draggable:drop', 'monitor(a):drop']);
	ordered.length = 0;

	cleanupA();
});

it('should call canMonitor() when a monitor is registered, if it is registered during a drag', () => {
	const [A] = getElements('div');
	const ordered: string[] = [];
	const canMonitor = jest.fn(() => true);

	const cleanupA = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(A),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: A,
			getInitialData: () => ({ name: 'Alex' }),
			onGenerateDragPreview: () => ordered.push('a:preview'),
			onDragStart: () => ordered.push('a:start'),
			onDrag: () => ordered.push('a:drag'),
			onDropTargetChange: () => ordered.push('a:change'),
			onDrop: () => ordered.push('a:drop'),
		}),
		// @ts-expect-error - TS2322 - Value may be undefined.
		dropTargetForElements({ element: A, getData: () => ({ name: 'Sam' }) }),
	);

	// lifting in [A]
	const initialInput = getDefaultInput({ clientX: 20 });
	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.lift(A, initialInput);
	expect(ordered).toEqual(['a:preview', 'a:start']);
	ordered.length = 0;

	// new monitor not called yet (it has not been registered yet)
	expect(canMonitor).not.toHaveBeenCalled();

	// now adding monitor
	const cleanupMonitor = monitorForElements({
		canMonitor: canMonitor,
		onGenerateDragPreview: () => ordered.push('monitor:preview'),
		onDragStart: () => ordered.push('monitor:start'),
		onDrag: () => ordered.push('monitor:drag'),
		onDropTargetChange: () => ordered.push('monitor:change'),
		onDrop: () => ordered.push('monitor:drop'),
	});
	{
		expect(canMonitor).toHaveBeenCalledTimes(1);
		const expected: ElementMonitorGetFeedbackArgs = {
			source: {
				// @ts-expect-error - TS2322 - Value may be undefined.
				element: A,
				data: { name: 'Alex' },
				dragHandle: null,
			},
			initial: {
				input: initialInput,
				dropTargets: [
					{
						// @ts-expect-error - TS2322 - Value may be undefined.
						element: A,
						dropEffect: 'move',
						data: { name: 'Sam' },
						isActiveDueToStickiness: false,
					},
				],
			},
		};
		expect(canMonitor).toHaveBeenCalledWith(expected);
		canMonitor.mockClear();
	}

	// [A] -> []
	const dragEnterInput = getDefaultInput({ clientX: 10 });
	fireEvent.dragEnter(document.body, dragEnterInput);
	expect(ordered).toEqual(['a:change', 'monitor:change']);
	ordered.length = 0;

	// dragging over []
	fireEvent.dragOver(document.body);
	// @ts-expect-error
	requestAnimationFrame.step();
	expect(ordered).toEqual(['a:drag', 'monitor:drag']);
	ordered.length = 0;

	// cancel
	fireEvent.dragEnd(document.body);
	expect(ordered).toEqual(['a:drop', 'monitor:drop']);
	ordered.length = 0;
	expect(canMonitor).toHaveBeenCalledTimes(0);

	// starting another drag
	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragStart(A);

	// on the next drag, the new monitor has it's `onGenerateDragPreview` function called
	expect(ordered).toEqual(['a:preview', 'monitor:preview']);

	cleanupA();
	cleanupMonitor();
});

it('should not publish events to monitors added during a drag if they say they cannot monitor events', () => {
	const [A] = getElements('div');
	const ordered: string[] = [];
	const canMonitor = jest.fn(() => false);

	const cleanupA = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(A),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: A,
			onGenerateDragPreview: () => ordered.push('a:preview'),
			onDragStart: () => ordered.push('a:start'),
			onDrag: () => ordered.push('a:drag'),
			onDropTargetChange: () => ordered.push('a:change'),
			onDrop: () => ordered.push('a:drop'),
		}),
		// @ts-expect-error - TS2322 - Value may be undefined.
		dropTargetForElements({ element: A }),
	);

	// lifting in [A]
	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.lift(A);
	expect(ordered).toEqual(['a:preview', 'a:start']);
	ordered.length = 0;

	// now adding monitor
	const cleanupMonitor = monitorForElements({
		canMonitor: canMonitor,
		onGenerateDragPreview: () => ordered.push('monitor:preview'),
		onDragStart: () => ordered.push('monitor:start'),
		onDrag: () => ordered.push('monitor:drag'),
		onDropTargetChange: () => ordered.push('monitor:change'),
		onDrop: () => ordered.push('monitor:drop'),
	});

	// [A] -> []
	fireEvent.dragEnter(document.body);
	// checking if monitor can be used (but it will say false)
	expect(canMonitor).toHaveBeenCalledTimes(1);
	canMonitor.mockClear();
	expect(ordered).toEqual(['a:change']);
	ordered.length = 0;

	// dragging over []
	fireEvent.dragOver(document.body);
	// @ts-expect-error
	requestAnimationFrame.step();
	expect(ordered).toEqual(['a:drag']);
	ordered.length = 0;

	// cancel
	fireEvent.dragEnd(document.body);
	expect(ordered).toEqual(['a:drop']);
	ordered.length = 0;
	expect(canMonitor).toHaveBeenCalledTimes(0);

	cleanupA();
	cleanupMonitor();
});
