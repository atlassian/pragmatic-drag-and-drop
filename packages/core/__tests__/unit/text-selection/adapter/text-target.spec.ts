import { monitorForTextSelection } from '../../../../src/adapter/monitor-for-text-selection';
import { combine } from '../../../../src/public-utils/combine';
import { appendToBody, getElements, getFirstTextNode, nativeDrag, reset } from '../../_util';

afterEach(reset);

test('standard - use provided text element', () => {
	const [paragraph] = getElements('p');
	// @ts-expect-error - TS18048 - Value may be undefined.
	paragraph.textContent = 'Text to be dragged';
	const ordered: Text[] = [];

	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(paragraph),
		monitorForTextSelection({
			onDragStart: (args) => ordered.push(args.source.target),
		}),
	);

	nativeDrag.startTextSelectionDrag({
		// @ts-expect-error - TS2322 - Value may be undefined.
		element: paragraph,
	});

	expect(ordered).toEqual([document.createTextNode('Text to be dragged')]);

	cleanup();
});

it('should not start a drag if there is no text in the drag', () => {
	const [paragraph] = getElements('p');
	// @ts-expect-error - TS18048 - Value may be undefined.
	paragraph.textContent = 'Text to be dragged';
	const ordered: Text[] = [];

	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(paragraph),
		monitorForTextSelection({
			onDragStart: (args) => ordered.push(args.source.target),
		}),
	);

	// @ts-expect-error - TS2345 - Value may be undefined.
	const text = getFirstTextNode(paragraph);

	const event = new DragEvent('dragstart', {
		cancelable: true,
		bubbles: true,
	});

	// not adding any text to the drag
	text.dispatchEvent(event);
	// @ts-expect-error
	requestAnimationFrame.step();

	expect(ordered).toEqual([]);

	cleanup();
});
