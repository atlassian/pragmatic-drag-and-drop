import { fireEvent } from '@testing-library/dom';

import { draggable, dropTargetForElements } from '../../../src/adapter/element-adapter';
import { combine } from '../../../src/public-utils/combine';
import { appendToBody, firePointer, getElements, reset } from '../_util';
import { findHoneyPot } from './_util';

afterEach(reset);

let windowAddEventListener: jest.SpyInstance;
let documentAddEventListener: jest.SpyInstance;
let windowRemoveEventListener: jest.SpyInstance;
let documentRemoveEventListener: jest.SpyInstance;

function clearMocks() {
	windowAddEventListener.mockClear();
	documentAddEventListener.mockClear();
	windowRemoveEventListener.mockClear();
	documentRemoveEventListener.mockClear();
}

beforeEach(() => {
	windowAddEventListener = jest.spyOn(window, 'addEventListener');
	documentAddEventListener = jest.spyOn(document, 'addEventListener');
	windowRemoveEventListener = jest.spyOn(window, 'removeEventListener');
	documentRemoveEventListener = jest.spyOn(document, 'removeEventListener');
});

afterEach(() => {
	windowAddEventListener.mockRestore();
	documentAddEventListener.mockRestore();
	windowRemoveEventListener.mockRestore();
	documentRemoveEventListener.mockRestore();
});

it('should cleanup event listeners when finished [not dropping on honey pot]', () => {
	const [element] = getElements('div');
	const ordered: string[] = [];
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(element),
		dropTargetForElements({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element,
			onGenerateDragPreview: () => ordered.push('dropTarget:preview'),
			onDragStart: () => ordered.push('dropTarget:start'),
			onDragEnter: () => ordered.push('dropTarget:enter'),
			onDragLeave: () => ordered.push('dropTarget:leave'),
			onDrop: () => ordered.push('dropTarget:drop'),
		}),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element,
			onGenerateDragPreview: () => ordered.push('draggable:preview'),
			onDragStart: () => ordered.push('draggable:start'),
			onDropTargetChange: () => ordered.push('draggable:change'),
			onDrop: () => ordered.push('draggable:drop'),
		}),
	);

	// our "honey pot" listener
	expect(windowAddEventListener).toHaveBeenCalledTimes(1);
	expect(windowAddEventListener).toHaveBeenNthCalledWith(
		1,
		'pointermove',
		expect.any(Function),
		expect.objectContaining({ capture: true }),
	);
	// our "element adapter" listener
	expect(documentAddEventListener).toHaveBeenCalledTimes(1);
	expect(documentAddEventListener).toHaveBeenNthCalledWith(
		1,
		'dragstart',
		expect.any(Function),
		// binding in the bubble phase
		undefined,
	);
	for (let i = 0; i < 5; i++) {
		clearMocks();

		// @ts-expect-error - TS2345 - Value may be undefined.
		firePointer.down(element, { clientX: 1 + i, clientY: 1 });
		// @ts-expect-error - TS2345 - Value may be undefined.
		firePointer.move(element, { clientX: 2 + i, clientY: 2 });

		// no more event listeners added yet
		expect(windowAddEventListener).not.toHaveBeenCalled();
		expect(documentAddEventListener).not.toHaveBeenCalled();

		// once the drag starts, a whole lot of listeners
		// will be added, including the honey pot one
		// @ts-expect-error - TS2345 - Value may be undefined.
		fireEvent.dragStart(element);

		expect(findHoneyPot()).toBeFalsy();
		expect(ordered).toEqual(['draggable:preview', 'dropTarget:preview']);
		ordered.length = 0;

		// start the drag
		// @ts-expect-error
		requestAnimationFrame.step();

		expect(findHoneyPot()).toBeTruthy();
		expect(ordered).toEqual(['draggable:start', 'dropTarget:start']);
		ordered.length = 0;

		// not dropping on the honey pot element so we keep it around
		// @ts-expect-error - TS2345 - Value may be undefined.
		fireEvent.drop(element, { clientX: 4 + i, clientY: 4 });

		expect(ordered).toEqual(['draggable:drop', 'dropTarget:drop']);
		ordered.length = 0;

		// honey pot still around after the drop
		expect(findHoneyPot()).toBeTruthy();

		// clear the honey pot
		// @ts-expect-error - TS2345 - Value may be undefined.
		firePointer.move(element);

		expect(findHoneyPot()).toBeFalsy();

		// all event listeners have been removed
		expect(windowRemoveEventListener).toHaveBeenCalled();
		expect(windowRemoveEventListener.mock.calls.length).toBe(
			windowAddEventListener.mock.calls.length,
		);
		// no event listeners added / removed on the document
		expect(documentAddEventListener).not.toHaveBeenCalled();
		expect(documentRemoveEventListener).not.toHaveBeenCalled();
	}

	cleanup();
});

it('should cleanup event listeners when finished [dropping on honey pot]', () => {
	const [element] = getElements('div');
	const ordered: string[] = [];
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(element),
		dropTargetForElements({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element,
			onGenerateDragPreview: () => ordered.push('dropTarget:preview'),
			onDragStart: () => ordered.push('dropTarget:start'),
			onDragEnter: () => ordered.push('dropTarget:enter'),
			onDragLeave: () => ordered.push('dropTarget:leave'),
			onDrop: () => ordered.push('dropTarget:drop'),
		}),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element,
			onGenerateDragPreview: () => ordered.push('draggable:preview'),
			onDragStart: () => ordered.push('draggable:start'),
			onDropTargetChange: () => ordered.push('draggable:change'),
			onDrop: () => ordered.push('draggable:drop'),
		}),
	);

	// our "honey pot" listener
	expect(windowAddEventListener).toHaveBeenCalledTimes(1);
	expect(windowAddEventListener).toHaveBeenNthCalledWith(1, 'pointermove', expect.any(Function), {
		capture: true,
	});
	// our "element adapter" listener
	expect(documentAddEventListener).toHaveBeenCalledTimes(1);
	expect(documentAddEventListener).toHaveBeenNthCalledWith(
		1,
		'dragstart',
		expect.any(Function),
		// binding in the bubble phase
		undefined,
	);

	for (let i = 0; i < 5; i++) {
		clearMocks();

		// @ts-expect-error - TS2345 - Value may be undefined.
		firePointer.down(element, { clientX: 1 + i, clientY: 1 });
		// @ts-expect-error - TS2345 - Value may be undefined.
		firePointer.move(element, { clientX: 2 + i, clientY: 2 });

		// no more event listeners added yet
		expect(windowAddEventListener).not.toHaveBeenCalled();
		expect(documentAddEventListener).not.toHaveBeenCalled();

		// once the drag starts, a whole lot of listeners
		// will be added, including the honey pot one
		// @ts-expect-error - TS2345 - Value may be undefined.
		fireEvent.dragStart(element);

		expect(findHoneyPot()).toBeFalsy();
		expect(ordered).toEqual(['draggable:preview', 'dropTarget:preview']);
		ordered.length = 0;

		// start the drag
		// @ts-expect-error
		requestAnimationFrame.step();

		expect(findHoneyPot()).toBeTruthy();
		expect(ordered).toEqual(['draggable:start', 'dropTarget:start']);
		ordered.length = 0;

		// dropping on the honey pot
		// @ts-expect-error - TS2345 - Value may be undefined.
		fireEvent.drop(element, { clientX: 2 + i, clientY: 2 });

		expect(ordered).toEqual(['draggable:drop', 'dropTarget:drop']);
		ordered.length = 0;

		// honey pot removed as we dropped on it
		expect(findHoneyPot()).toBeFalsy();

		// all event listeners have been removed
		expect(windowRemoveEventListener).toHaveBeenCalled();
		expect(windowRemoveEventListener.mock.calls.length).toBe(
			windowAddEventListener.mock.calls.length,
		);
		// no event listeners added / removed on the document
		expect(documentAddEventListener).not.toHaveBeenCalled();
		expect(documentRemoveEventListener).not.toHaveBeenCalled();

		// checking nothing else called after another user action

		clearMocks();

		// @ts-expect-error - TS2345 - Value may be undefined.
		firePointer.move(element);

		expect(windowAddEventListener).not.toHaveBeenCalled();
		expect(windowRemoveEventListener).not.toHaveBeenCalled();
		expect(documentAddEventListener).not.toHaveBeenCalled();
		expect(documentRemoveEventListener).not.toHaveBeenCalled();
	}

	cleanup();
});

it('should remove all event listeners when adapter is unmounted', () => {
	const [element] = getElements('div');
	const ordered: string[] = [];
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(element),
		dropTargetForElements({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element,
			onGenerateDragPreview: () => ordered.push('dropTarget:preview'),
			onDragStart: () => ordered.push('dropTarget:start'),
			onDragEnter: () => ordered.push('dropTarget:enter'),
			onDragLeave: () => ordered.push('dropTarget:leave'),
			onDrop: () => ordered.push('dropTarget:drop'),
		}),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element,
			onGenerateDragPreview: () => ordered.push('draggable:preview'),
			onDragStart: () => ordered.push('draggable:start'),
			onDropTargetChange: () => ordered.push('draggable:change'),
			onDrop: () => ordered.push('draggable:drop'),
		}),
	);

	expect(windowAddEventListener).toHaveBeenNthCalledWith(1, 'pointermove', expect.any(Function), {
		capture: true,
	});
	expect(windowRemoveEventListener).toHaveBeenCalledTimes(0);

	cleanup();

	expect(windowRemoveEventListener).toHaveBeenCalledTimes(1);
	expect(windowRemoveEventListener).toHaveBeenNthCalledWith(
		1,
		'pointermove',
		expect.any(Function),
		{
			capture: true,
		},
	);
});
