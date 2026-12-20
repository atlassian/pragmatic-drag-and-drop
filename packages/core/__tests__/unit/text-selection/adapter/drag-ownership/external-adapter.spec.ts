import { monitorForExternal } from '../../../../../src/adapter/monitor-for-external';
import { combine } from '../../../../../src/public-utils/combine';
import { appendToBody, getElements, nativeDrag, reset } from '../../../_util';

afterEach(reset);

test('text selection drags should not trigger the external adapter', () => {
	const [A] = getElements('div');
	const [paragraph] = getElements('div');
	// @ts-expect-error - TS18048 - Value may be undefined.
	paragraph.textContent = 'Hello world';
	const ordered: string[] = [];

	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(A),
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(paragraph),
		monitorForExternal({
			onDragStart: () => ordered.push('a(external):start'),
		}),
	);

	nativeDrag.startTextSelectionDrag({
		// @ts-expect-error - TS2322 - Value may be undefined.
		element: paragraph,
	});

	expect(ordered).toEqual([]);

	cleanup();
});
