import { fireEvent } from '@testing-library/dom';

import { draggable, monitorForElements } from '../../../../src/adapter/element-adapter';
import { combine } from '../../../../src/public-utils/combine';
import { appendToBody, getElements, reset } from '../../_util';

afterEach(reset);

it('should not treat two monitors as equal that share the same arguments', () => {
	const [A] = getElements('div');
	const ordered: string[] = [];
	const args = {
		onGenerateDragPreview: () => ordered.push('monitor:preview'),
	};
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(A),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: A,
			onGenerateDragPreview: () => ordered.push('draggable:preview'),
		}),
		monitorForElements(args),
		monitorForElements(args),
	);

	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragStart(A);

	expect(ordered).toEqual(['draggable:preview', 'monitor:preview', 'monitor:preview']);

	cleanup();
});
