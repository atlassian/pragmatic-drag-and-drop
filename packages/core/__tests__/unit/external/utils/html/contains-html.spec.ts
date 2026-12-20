import invariant from 'tiny-invariant';

import { dropTargetForExternal } from '../../../../../src/adapter/drop-target-for-external';
import type { ExternalEventBasePayload } from '../../../../../src/adapter/external-adapter-types';
import { monitorForExternal } from '../../../../../src/adapter/monitor-for-external';
import { combine } from '../../../../../src/public-utils/combine';
import { containsHTML } from '../../../../../src/public-utils/external/contains-html';
import { appendToBody, getBubbleOrderedTree, nativeDrag, reset } from '../../../_util';

afterEach(reset);

test('when dragging no html, containHTML() should return false', () => {
	const [A] = getBubbleOrderedTree();
	const ordered: string[] = [];
	const payloads: ExternalEventBasePayload[] = [];
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(A),
		dropTargetForExternal({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: A,
		}),
		monitorForExternal({
			onDragStart: (args) => {
				ordered.push('start');
				payloads.push(args);
			},
			onDrop: (args) => {
				ordered.push('drop');
				payloads.push(args);
			},
		}),
	);

	nativeDrag.startExternal({ items: [{ data: 'Hello', type: 'text/plain' }] });

	expect(ordered).toEqual(['start']);
	expect(payloads.length).toBe(1);
	const first = payloads[0];
	invariant(first);
	expect(containsHTML(first)).toBe(false);
	ordered.length = 0;
	payloads.length = 0;

	// Okay, now let's drop
	nativeDrag.drop({ items: [{ data: 'Hello', type: 'text/plain' }] });

	expect(ordered).toEqual(['drop']);
	expect(payloads.length).toBe(1);
	const second = payloads[0];
	invariant(second);
	expect(containsHTML(second)).toBe(false);

	cleanup();
});

test('when dragging html, containHTML() should return true', () => {
	const [A] = getBubbleOrderedTree();
	const ordered: string[] = [];
	const payloads: ExternalEventBasePayload[] = [];
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(A),
		dropTargetForExternal({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: A,
		}),
		monitorForExternal({
			onDragStart: (args) => {
				ordered.push('start');
				payloads.push(args);
			},
			onDrop: (args) => {
				ordered.push('drop');
				payloads.push(args);
			},
		}),
	);

	const items = [{ data: '<h1>hi</h1>', type: 'text/html' }];
	nativeDrag.startExternal({ items });

	expect(ordered).toEqual(['start']);
	expect(payloads.length).toBe(1);
	const first = payloads[0];
	invariant(first);
	expect(containsHTML(first)).toBe(true);
	ordered.length = 0;
	payloads.length = 0;

	// Okay, now let's drop
	nativeDrag.drop({ items });

	expect(ordered).toEqual(['drop']);
	expect(payloads.length).toBe(1);
	const second = payloads[0];
	invariant(second);
	expect(containsHTML(second)).toBe(true);

	cleanup();
});

test('when dragging multiple types of native data (including html), containsHTML() should return true', () => {
	const [A] = getBubbleOrderedTree();
	const ordered: string[] = [];
	const payloads: ExternalEventBasePayload[] = [];
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(A),
		dropTargetForExternal({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: A,
		}),
		monitorForExternal({
			onDragStart: (args) => {
				ordered.push('start');
				payloads.push(args);
			},
			onDrop: (args) => {
				ordered.push('drop');
				payloads.push(args);
			},
		}),
	);

	const items = [
		{ data: '<h1>Alex was here<h1>', type: 'text/html' },
		{ data: 'Hello', type: 'text/plain' },
	];
	nativeDrag.startExternal({
		items,
	});

	expect(ordered).toEqual(['start']);
	expect(payloads.length).toBe(1);
	const first = payloads[0];
	invariant(first);
	expect(containsHTML(first)).toBe(true);
	ordered.length = 0;
	payloads.length = 0;

	// Okay, now lets drop

	nativeDrag.drop({ items });

	expect(ordered).toEqual(['drop']);
	expect(payloads.length).toBe(1);
	const second = payloads[0];
	invariant(second);
	expect(containsHTML(second)).toBe(true);

	cleanup();
});
