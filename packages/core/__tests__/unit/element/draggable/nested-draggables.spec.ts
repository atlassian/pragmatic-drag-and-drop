import { draggable } from '../../../../src/adapter/element-adapter';
import { combine } from '../../../../src/public-utils/combine';
import { appendToBody, getBubbleOrderedTree, reset, userEvent } from '../../_util';

afterEach(reset);

it('should allow nested draggables', () => {
	const [child, parent] = getBubbleOrderedTree();
	const ordered: string[] = [];

	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(parent),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: parent,
			onDragStart: () => ordered.push('parent:start'),
			onDrop: () => ordered.push('parent:drop'),
		}),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: child,
			onDragStart: () => ordered.push('child:start'),
			onDrop: () => ordered.push('child:drop'),
		}),
	);

	// lets drag the child
	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.lift(child);
	userEvent.drop(document.body);

	expect(ordered).toEqual(['child:start', 'child:drop']);
	ordered.length = 0;

	// now lets drag the parent
	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.lift(parent);
	userEvent.drop(document.body);
	expect(ordered).toEqual(['parent:start', 'parent:drop']);

	cleanup();
});
