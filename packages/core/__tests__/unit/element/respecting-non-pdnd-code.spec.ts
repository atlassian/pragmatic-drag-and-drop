import { createEvent, fireEvent } from '@testing-library/dom';
import { bind, bindAll } from 'bind-event-listener';

import { skipAutoA11yFile } from '@atlassian/a11y-jest-testing/skip-file-decorator';

import { draggable, monitorForElements } from '../../../src/adapter/element-adapter';
import { combine } from '../../../src/public-utils/combine';
import {
	addItemsToEvent,
	appendToBody,
	getBubbleOrderedTree,
	getElements,
	nativeDrag,
	reset,
	select,
	userEvent,
} from '../_util';

// This file exposes one or more accessibility violations. Testing is currently skipped but violations need to
// be fixed in a timely manner or result in escalation. Once all violations have been fixed, you can remove
// the next line and associated import. For more information, see go/afm-a11y-tooling:jest
skipAutoA11yFile();

afterEach(reset);

test('do not start if the "dragstart" event is cancelled', () => {
	const [element] = getElements('div');
	const ordered: string[] = [];
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(element),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element,
			onGenerateDragPreview: () => ordered.push('draggable:preview'),
		}),
		monitorForElements({
			onGenerateDragPreview: () => ordered.push('monitor:preview'),
		}),
		bind(window, {
			type: 'dragstart',
			listener: (event) => {
				ordered.push('cancelled');
				event.preventDefault();
			},
			// hit before our element adapter
			options: { capture: true },
		}),
	);

	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragStart(element);

	expect(ordered).toEqual(['cancelled']);

	cleanup();
});

test('do not start if an unmanaged element is being dragged (<div draggable="true">)', () => {
	const [managed, parent] = getElements('div');
	const [unmanaged] = getElements('div');
	// @ts-expect-error - TS18048 - Value may be undefined.
	unmanaged.draggable = true;
	const ordered: string[] = [];
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(unmanaged),
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(parent),
		// this is needed so that our element adapter start event listeners will be added
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: managed,
			onGenerateDragPreview: () => ordered.push('managed:preview'),
		}),
		monitorForElements({
			onGenerateDragPreview: () => ordered.push('monitor:preview'),
		}),
		// @ts-expect-error - TS2345 - Value may be undefined.
		bind(unmanaged, {
			type: 'dragstart',
			listener: () => ordered.push('unmanaged:drag-start'),
		}),
	);

	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragStart(unmanaged);

	expect(ordered).toEqual(['unmanaged:drag-start']);

	cleanup();
});

test('do not start if an unmanaged element is being dragged (<a>)', () => {
	const [managed, parent] = getElements('div');
	const [unmanaged] = getElements('a');
	// @ts-expect-error - TS18048 - Value may be undefined.
	unmanaged.href = 'https://domevents.dev';
	const ordered: string[] = [];
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(unmanaged),
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(parent),
		// this is needed so that our element adapter start event listeners will be added
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: managed,
			onGenerateDragPreview: () => ordered.push('managed:preview'),
		}),
		monitorForElements({
			onGenerateDragPreview: () => ordered.push('monitor:preview'),
		}),
		// @ts-expect-error - TS2345 - Value may be undefined.
		bind(unmanaged, {
			type: 'dragstart',
			listener: () => ordered.push('unmanaged:drag-start'),
		}),
	);

	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragStart(unmanaged);

	expect(ordered).toEqual(['unmanaged:drag-start']);

	cleanup();
});

test('do not start if an unmanaged element is being dragged (<img>)', () => {
	const [managed, parent] = getElements('div');
	const [unmanaged] = getElements('img');
	// a tiny transparent gif
	// @ts-expect-error - TS18048 - Value may be undefined.
	unmanaged.src =
		'data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==';

	const ordered: string[] = [];
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(unmanaged),
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(parent),
		// this is needed so that our element adapter start event listeners will be added
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: managed,
			onGenerateDragPreview: () => ordered.push('managed:preview'),
		}),
		monitorForElements({
			onGenerateDragPreview: () => ordered.push('monitor:preview'),
		}),
		// @ts-expect-error - TS2345 - Value may be undefined.
		bind(unmanaged, {
			type: 'dragstart',
			listener: () => ordered.push('unmanaged:drag-start'),
		}),
	);

	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragStart(unmanaged);

	expect(ordered).toEqual(['unmanaged:drag-start']);

	cleanup();
});

test('do not start if a text selection is being dragged', () => {
	const [element] = getElements('div');
	const [paragraph] = getElements('p');
	// @ts-expect-error - TS18048 - Value may be undefined.
	paragraph.textContent = 'Hello world';
	const ordered: string[] = [];
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(element),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element,
			onGenerateDragPreview: () => ordered.push('draggable:preview'),
		}),
		monitorForElements({
			onGenerateDragPreview: () => ordered.push('monitor:preview'),
		}),
	);

	// @ts-expect-error - TS2322 - Value may be undefined.
	nativeDrag.startTextSelectionDrag({ element: paragraph });

	expect(ordered).toEqual([]);

	cleanup();
});

// Currently editor is leaning on the behaviour where a text selection drag where the event.target is
// a draggable element will trigger the element adapter.
// Ideally we unwind this in the future.
test.skip('do not start if a text selection is being dragged [when the event.target is a draggable element]', () => {
	const [child, parent] = getBubbleOrderedTree('div');
	// @ts-expect-error - TS18048 - Value may be undefined.
	child.prepend(document.createTextNode('child'));
	// @ts-expect-error - TS18048 - Value may be undefined.
	parent.prepend(document.createTextNode('parent'));

	// validating setup
	// @ts-expect-error - TS18048 - Value may be undefined.
	expect(parent.outerHTML).toBe('<div>parent<div>child</div></div>');
	// @ts-expect-error - TS18048 - Value may be undefined.
	expect(parent.textContent).toBe('parentchild');

	const ordered: string[] = [];
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(parent),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: child,
			onGenerateDragPreview: () => ordered.push('draggable:preview'),
		}),
		monitorForElements({
			onGenerateDragPreview: () => ordered.push('monitor:preview'),
		}),
		// @ts-expect-error - TS2345 - Value may be undefined.
		select(child),
	);

	const event = new DragEvent('dragstart', {
		cancelable: true,
		bubbles: true,
	});

	addItemsToEvent({
		event,
		items: [
			// @ts-expect-error - TS18048 - Value may be undefined.
			{ type: 'text/plain', data: parent.textContent ?? '' },
			// @ts-expect-error - TS18048 - Value may be undefined.
			{ type: 'text/html', data: parent.outerHTML },
		],
	});

	// @ts-expect-error - TS18048 - Value may be undefined.
	child.dispatchEvent(event);
	// @ts-expect-error
	requestAnimationFrame.step();

	expect(ordered).toEqual([]);

	cleanup();
});

test('do not start if an unmanaged element is being dragged (<div draggable="true">) [child of draggable]', () => {
	const [unmanaged, managed] = getBubbleOrderedTree();
	// @ts-expect-error - TS18048 - Value may be undefined.
	unmanaged.draggable = true;
	const ordered: string[] = [];
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(managed),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: managed,
			onGenerateDragPreview: () => ordered.push('managed:preview'),
		}),
		monitorForElements({
			onGenerateDragPreview: () => ordered.push('monitor:preview'),
		}),
		// @ts-expect-error - TS2345 - Value may be undefined.
		bind(unmanaged, {
			type: 'dragstart',
			listener: () => ordered.push('unmanaged:drag-start'),
		}),
	);

	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragStart(unmanaged);

	expect(ordered).toEqual(['unmanaged:drag-start']);

	cleanup();
});

test('do not start if an unmanaged element is being dragged (<a>) [child of draggable]', () => {
	const [managed] = getElements('div');
	const [unmanaged] = getElements('a');
	// @ts-expect-error - TS18048 - Value may be undefined.
	unmanaged.href = 'https://domevents.dev';
	// @ts-expect-error - TS18048/TS2345 - Value may be undefined.
	managed.appendChild(unmanaged);

	const ordered: string[] = [];
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(unmanaged),
		// this is needed so that our element adapter start event listeners will be added
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: managed,
			onGenerateDragPreview: () => ordered.push('managed:preview'),
		}),
		monitorForElements({
			onGenerateDragPreview: () => ordered.push('monitor:preview'),
		}),
		// @ts-expect-error - TS2345 - Value may be undefined.
		bind(unmanaged, {
			type: 'dragstart',
			listener: () => ordered.push('unmanaged:drag-start'),
		}),
	);

	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragStart(unmanaged);

	expect(ordered).toEqual(['unmanaged:drag-start']);

	cleanup();
});

test('do not start if an unmanaged element is being dragged (<img>) [child of draggable]', () => {
	const [managed] = getElements('div');
	const [unmanaged] = getElements('img');
	// @ts-expect-error - TS18048/TS2345 - Value may be undefined.
	managed.appendChild(unmanaged);
	// a tiny transparent gif
	// @ts-expect-error - TS18048 - Value may be undefined.
	unmanaged.src =
		'data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==';

	const ordered: string[] = [];
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(unmanaged),
		// this is needed so that our element adapter start event listeners will be added
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: managed,
			onGenerateDragPreview: () => ordered.push('managed:preview'),
		}),
		monitorForElements({
			onGenerateDragPreview: () => ordered.push('monitor:preview'),
		}),
		// @ts-expect-error - TS2345 - Value may be undefined.
		bind(unmanaged, {
			type: 'dragstart',
			listener: () => ordered.push('unmanaged:drag-start'),
		}),
	);

	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragStart(unmanaged);

	expect(ordered).toEqual(['unmanaged:drag-start']);

	cleanup();
});

test('do not start if a text selection is being dragged [child of draggable]', () => {
	const [element] = getElements('div');
	const [paragraph] = getElements('p');
	// @ts-expect-error - TS18048 - Value may be undefined.
	paragraph.textContent = 'Hello world';
	// @ts-expect-error - TS18048/TS2345 - Value may be undefined.
	element.appendChild(paragraph);
	const ordered: string[] = [];
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(element),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element,
			onGenerateDragPreview: () => ordered.push('draggable:preview'),
		}),
		monitorForElements({
			onGenerateDragPreview: () => ordered.push('monitor:preview'),
		}),
	);

	// @ts-expect-error - TS2322 - Value may be undefined.
	nativeDrag.startTextSelectionDrag({ element: paragraph });

	expect(ordered).toEqual([]);

	cleanup();
});

test('a unmanaged child draggable should not start dragging if a managed parent is dragging', () => {
	const [unmanagedChild, parent] = getBubbleOrderedTree();
	const ordered: string[] = [];
	// @ts-expect-error - TS18048 - Value may be undefined.
	unmanagedChild.draggable = true;
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(parent),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: parent,
			onGenerateDragPreview: () => ordered.push('parent:preview'),
		}),
		// @ts-expect-error - TS2345 - Value may be undefined.
		bind(unmanagedChild, {
			type: 'dragstart',
			listener: () => ordered.push('child:start'),
		}),
	);

	// the closest draggable element will be marked as the `event.target` for the dragstart event
	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragStart(parent);

	expect(ordered).toEqual(['parent:preview']);

	cleanup();
});

test('an unmanaged "drop" event should not be cancelled', () => {
	const [draggableEl, unmanagedDropTarget] = getElements('div');
	const ordered: string[] = [];
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(draggableEl, unmanagedDropTarget),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: draggableEl,
			onDragStart: () => ordered.push('draggable:start'),
			onDrop: ({ location }) =>
				ordered.push(`draggable:drop - drop targets: ${location.current.dropTargets.length}`),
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

	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.lift(draggableEl);

	expect(ordered).toEqual(['draggable:start']);
	ordered.length = 0;

	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragEnter(unmanagedDropTarget);

	expect(ordered).toEqual(['unmanaged:enter']);
	ordered.length = 0;

	// @ts-expect-error - TS2345 - Value may be undefined.
	const event = createEvent.drop(unmanagedDropTarget);
	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent(unmanagedDropTarget, event);

	expect(event.defaultPrevented).toBe(false);
	expect(ordered).toEqual(['draggable:drop - drop targets: 0', 'unmanaged:drop']);

	cleanup();
});
