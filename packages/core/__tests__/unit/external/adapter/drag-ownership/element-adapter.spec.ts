import { fireEvent } from '@testing-library/dom';

import { skipAutoA11yFile } from '@atlassian/a11y-jest-testing/skip-file-decorator';

import { dropTargetForExternal } from '../../../../../src/adapter/drop-target-for-external';
import { draggable, dropTargetForElements } from '../../../../../src/adapter/element-adapter';
import { elementAdapterNativeDataKey } from '../../../../../src/adapter/element-adapter-native-data-key';
import { monitorForExternal } from '../../../../../src/adapter/monitor-for-external';
import { combine } from '../../../../../src/public-utils/combine';
import { appendToBody, getBubbleOrderedTree, getElements, reset, userEvent } from '../../../_util';

// This file exposes one or more accessibility violations. Testing is currently skipped but violations need to
// be fixed in a timely manner or result in escalation. Once all violations have been fixed, you can remove
// the next line and associated import. For more information, see go/afm-a11y-tooling:jest
skipAutoA11yFile();

afterEach(reset);

test('controlled internal drags should not trigger the external adapter', () => {
	const [draggableEl, A] = getBubbleOrderedTree();
	const [link] = getElements('a');
	// @ts-expect-error - TS18048 - Value may be undefined.
	link.href = '#hello';
	const ordered: string[] = [];

	// @ts-expect-error - TS18048/TS2345 - Value may be undefined.
	A.appendChild(link);
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(A),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: draggableEl,
			onDragStart: () => ordered.push('draggable:start'),
		}),
		dropTargetForExternal({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: A,
		}),
		monitorForExternal({
			onDragStart: () => ordered.push('monitor(external):start'),
		}),
	);

	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.lift(draggableEl);

	expect(ordered).toEqual(['draggable:start']);

	cleanup();
});

test('a draggable adding external drag data should not cause the native adapter to start', () => {
	const [A] = getElements('div');
	const ordered: string[] = [];

	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(A),
		monitorForExternal({
			onDragStart: () => ordered.push('monitor(external):start'),
		}),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: A,
			getInitialDataForExternal: () => ({ 'text/plain': 'Hello world' }),
			onDragStart: () => ordered.push('draggable:start'),
			onGenerateDragPreview: () => ordered.push('draggable:preview'),
		}),
		dropTargetForElements({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: A,
			onDragStart: () => ordered.push('target(element):start'),
		}),
	);

	const event = new DragEvent('dragstart', {
		bubbles: true,
		cancelable: true,
	});
	// @ts-expect-error - TS18048 - Value may be undefined.
	A.dispatchEvent(event);

	// native data attached to event
	expect(event.dataTransfer?.types).toEqual([
		// our default type
		elementAdapterNativeDataKey,
		// the newly added type
		'text/plain',
	]);
	expect(ordered).toEqual(['draggable:preview']);
	ordered.length = 0;

	// finish the lift
	// @ts-expect-error
	requestAnimationFrame.step();

	expect(ordered).toEqual(['draggable:start', 'target(element):start']);

	cleanup();
});

test('dragging a draggable into a new window should not trigger a native drag if the draggable attached no external native data', () => {
	const [A] = getElements('div');
	const ordered: string[] = [];

	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(A),
		monitorForExternal({
			onDragStart: () => ordered.push(`monitor:start-external`),
			onDrop: () => ordered.push(`monitor:drop-external`),
		}),
		dropTargetForExternal({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: A,
			onDragEnter: () => ordered.push(`A:enter-external`),
			onDrop: () => ordered.push(`A:drop-external`),
		}),
	);

	// validation: a native drag would trigger an external drag
	{
		const event = new DragEvent('dragenter', {
			bubbles: true,
			cancelable: true,
		});
		event.dataTransfer?.items.add('Hello', 'text/plain');

		window.dispatchEvent(event);
		// @ts-expect-error
		requestAnimationFrame.step();
		expect(ordered).toEqual(['monitor:start-external']);
		ordered.length = 0;

		// @ts-expect-error - TS2345 - Value may be undefined.
		fireEvent.dragEnter(A);
		expect(ordered).toEqual(['A:enter-external']);
		ordered.length = 0;

		// @ts-expect-error - TS2345 - Value may be undefined.
		fireEvent.drop(A);
		expect(ordered).toEqual(['A:drop-external', 'monitor:drop-external']);
		ordered.length = 0;
	}

	// actual test: the only native type is our element adapter key
	{
		const event = new DragEvent('dragenter', {
			bubbles: true,
			cancelable: true,
		});
		event.dataTransfer?.items.add('', elementAdapterNativeDataKey);
		window.dispatchEvent(event);
		// @ts-expect-error
		requestAnimationFrame.step();

		expect(ordered).toEqual([]);

		// @ts-expect-error - TS2345 - Value may be undefined.
		fireEvent.dragEnter(A);
		expect(ordered).toEqual([]);

		// @ts-expect-error - TS2345 - Value may be undefined.
		fireEvent.drop(A);
		expect(ordered).toEqual([]);
	}

	cleanup();
});

test('a cancelled local dragstart should not block a subsequent external drag', () => {
	const [A] = getElements('div');
	const ordered: string[] = [];

	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(A),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: A,
			canDrag: () => false,
		}),
		monitorForExternal({
			onDragStart: () => ordered.push('monitor(external):start'),
			onDrop: () => ordered.push('monitor(external):drop'),
		}),
	);

	// Attempt local drag that gets cancelled (browser never fires dragend)
	const dragStart = new DragEvent('dragstart', {
		bubbles: true,
		cancelable: true,
	});
	// @ts-expect-error - TS18048 - Value may be undefined.
	A.dispatchEvent(dragStart);
	expect(dragStart.defaultPrevented).toBe(true);

	// Immediately start an external drag entering the window
	const dragEnter = new DragEvent('dragenter', {
		bubbles: true,
		cancelable: true,
	});
	dragEnter.dataTransfer?.items.add('Hello', 'text/plain');
	window.dispatchEvent(dragEnter);
	// @ts-expect-error
	requestAnimationFrame.step();

	expect(ordered).toEqual(['monitor(external):start']);

	// Clean up external drag
	fireEvent.dragLeave(window, { relatedTarget: null });
	cleanup();
});
