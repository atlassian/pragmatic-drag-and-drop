import { draggable, monitorForElements } from '../../../../../src/adapter/element-adapter';
import { monitorForTextSelection } from '../../../../../src/adapter/monitor-for-text-selection';
import { combine } from '../../../../../src/public-utils/combine';
import { appendToBody, getBubbleOrderedTree, nativeDrag, reset } from '../../../_util';

afterEach(reset);

test('a text selection drag should not trigger the element adapter', () => {
	const [element] = getBubbleOrderedTree();
	// @ts-expect-error - TS18048 - Value may be undefined.
	element.textContent = 'Hello world';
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
			onGenerateDragPreview: () => ordered.push('element-monitor:preview'),
		}),
		monitorForTextSelection({
			onDragStart: () => ordered.push('text-monitor:preview'),
		}),
	);

	// @ts-expect-error - TS2322 - Value may be undefined.
	nativeDrag.startTextSelectionDrag({ element });

	expect(ordered).toEqual(['text-monitor:preview']);

	cleanup();
});
