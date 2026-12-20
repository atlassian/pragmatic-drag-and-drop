import { fireEvent } from '@testing-library/dom';

import { draggable, dropTargetForElements } from '../../../src/adapter/element-adapter';
import { combine } from '../../../src/public-utils/combine';
import { appendToBody, getElements, reset, userEvent } from '../_util';

afterEach(reset);

it('should allow consecutive drag and drop operations', () => {
	const [target] = getElements('div');
	const ordered: string[] = [];
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(target),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: target,
			onGenerateDragPreview: () => ordered.push('draggable:preview'),
			onDragStart: () => ordered.push('draggable:start'),
			onDrop: () => ordered.push('draggable:drop'),
		}),
		dropTargetForElements({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: target,
			onGenerateDragPreview: () => ordered.push('dropTarget:preview'),
			onDragStart: () => ordered.push('dropTarget:start'),
			onDrop: () => ordered.push('dropTarget:drop'),
			onDragEnter: () => ordered.push('dropTarget:enter'),
			onDropTargetChange: () => ordered.push('dropTarget:update'),
			onDragLeave: () => ordered.push('dropTarget:leave'),
		}),
	);

	// [dropTarget] -> drop
	for (let i = 0; i < 10; i++) {
		ordered.push(`attempt ${i}`);
		// @ts-expect-error - TS2345 - Value may be undefined.
		userEvent.lift(target);
		// @ts-expect-error - TS2345 - Value may be undefined.
		userEvent.drop(target);
		expect(ordered).toEqual([
			`attempt ${i}`,
			'draggable:preview',
			'dropTarget:preview',
			'draggable:start',
			'dropTarget:start',
			'draggable:drop',
			'dropTarget:drop',
		]);
		ordered.length = 0;
	}

	// [dropTarget] -> cancel
	for (let i = 0; i < 10; i++) {
		ordered.push(`attempt ${i}`);
		// @ts-expect-error - TS2345 - Value may be undefined.
		userEvent.lift(target);
		userEvent.cancel();
		expect(ordered).toEqual([
			`attempt ${i}`,
			'draggable:preview',
			'dropTarget:preview',
			'draggable:start',
			'dropTarget:start',
			// cancel will trigger us to leave the drop target
			'dropTarget:update',
			'dropTarget:leave',
			'draggable:drop',
		]);
		ordered.length = 0;
	}

	cleanup();
});

it('should allow consecutive drag and drop operations (with lift flushing)', () => {
	const [target] = getElements('div');
	const ordered: string[] = [];
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(target),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: target,
			onGenerateDragPreview: () => ordered.push('draggable:preview'),
			onDragStart: () => ordered.push('draggable:start'),
			onDrop: () => ordered.push('draggable:drop'),
		}),
		dropTargetForElements({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: target,
			onGenerateDragPreview: () => ordered.push('dropTarget:preview'),
			onDragStart: () => ordered.push('dropTarget:start'),
			onDrop: () => ordered.push('dropTarget:drop'),
			onDragEnter: () => ordered.push('dropTarget:enter'),
			onDropTargetChange: () => ordered.push('dropTarget:update'),
			onDragLeave: () => ordered.push('dropTarget:leave'),
		}),
	);

	// [dropTarget] -> drop
	for (let i = 0; i < 10; i++) {
		ordered.push(`attempt ${i}`);
		// not waiting for the lift to be completed, it will be flushed
		// @ts-expect-error - TS2345 - Value may be undefined.
		fireEvent.dragStart(target);
		// @ts-expect-error - TS2345 - Value may be undefined.
		userEvent.drop(target);
		expect(ordered).toEqual([
			`attempt ${i}`,
			'draggable:preview',
			'dropTarget:preview',
			'draggable:start',
			'dropTarget:start',
			'draggable:drop',
			'dropTarget:drop',
		]);
		ordered.length = 0;
	}

	// [dropTarget] -> cancel
	for (let i = 0; i < 10; i++) {
		ordered.push(`attempt ${i}`);
		// not waiting for the lift to be completed, it will be flushed
		// @ts-expect-error - TS2345 - Value may be undefined.
		fireEvent.dragStart(target);
		userEvent.cancel();
		expect(ordered).toEqual([
			`attempt ${i}`,
			'draggable:preview',
			'dropTarget:preview',
			'draggable:start',
			'dropTarget:start',
			// cancel will trigger us to leave the drop target
			'dropTarget:update',
			'dropTarget:leave',
			'draggable:drop',
		]);
		ordered.length = 0;
	}

	cleanup();
});
