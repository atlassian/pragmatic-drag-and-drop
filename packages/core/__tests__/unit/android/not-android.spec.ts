import { fireEvent } from '@testing-library/dom';
import { bind } from 'bind-event-listener';
import invariant from 'tiny-invariant';

import { dropTargetForExternal } from '../../../src/adapter/drop-target-for-external';
import { draggable } from '../../../src/adapter/element-adapter';
import { monitorForExternal } from '../../../src/adapter/monitor-for-external';
import { combine } from '../../../src/public-utils/combine';
import { getHTML } from '../../../src/public-utils/external/get-html';
import { androidFallbackText } from '../../../src/util/android';
import { textMediaType } from '../../../src/util/media-types/text-media-type';
import { appendToBody, getElements, nativeDrag, reset, userEvent } from '../_util';

/** Why these tests are in a separate file to `android.spec.ts`?
 * - our `isAndroid()` result is cached, so we need to reset it's cache
 * - using `jest.isolateModules(fn)` requires using `require()`
 * - `require()` in our repo (right now) makes all the types `any`
 */

afterEach(reset);

it('should not add a fake "text/plain" entry', () => {
	const [element] = getElements('div');
	const ordered: string[] = [];
	let transfer: DataTransfer = new DataTransfer();

	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(element),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element,
			onGenerateDragPreview: () => ordered.push('draggable:preview'),
			onDragStart: () => ordered.push('draggable:start'),
		}),
		bind(window, {
			type: 'dragstart',
			listener(event) {
				invariant(event.dataTransfer);
				ordered.push('native:start');
				transfer = event.dataTransfer;
			},
			// want to come in after the element adapter
			options: { capture: false },
		}),
	);

	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.lift(element);

	expect(ordered).toEqual(['draggable:preview', 'native:start', 'draggable:start']);
	invariant(transfer);

	expect(transfer.types).toEqual(['application/vnd.pdnd']);
	expect(transfer.getData('text/plain')).toEqual('');

	cleanup();
});

it('should not expose a "text/plain" type (or item) to the external adapter if the data is the fake android data', () => {
	const [A] = getElements('div');
	const ordered: string[] = [];

	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(A),
		dropTargetForExternal({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: A,
			onDragEnter: () => ordered.push('A:enter'),
			onDrop: () => ordered.push('A:drop'),
		}),
		monitorForExternal({
			onDragStart: ({ source }) => {
				ordered.push('monitor:start');
				// Android fallback is removed, and we only get html
				expect(source.types).toEqual(['text/html']);

				// items not exposed until drop
				expect(source.items).toEqual([]);
			},
			onDrop({ source }) {
				ordered.push('monitor:drop');

				// Android fallback is removed, and we only get html
				expect(source.types).toEqual(['text/html']);
				// item not exposed
				expect(source.items.length).toBe(1);
				// data not exposed
				expect(source.getStringData('text/plain')).toBe(null);

				expect(getHTML({ source: source })).toBe('<strong>Hello</strong>');
			},
		}),
	);

	nativeDrag.startExternal({
		items: [
			{ type: textMediaType, data: androidFallbackText },
			{ type: 'text/html', data: '<strong>Hello</strong>' },
		],
	});

	expect(ordered).toEqual(['monitor:start']);
	ordered.length = 0;

	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragEnter(A);
	expect(ordered).toEqual(['A:enter']);
	ordered.length = 0;

	nativeDrag.drop({
		items: [
			{ type: textMediaType, data: androidFallbackText },
			{ type: 'text/html', data: '<strong>Hello</strong>' },
		],
		target: A,
	});

	expect(ordered).toEqual(['A:drop', 'monitor:drop']);

	cleanup();
});
