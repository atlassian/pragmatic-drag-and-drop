import { skipAutoA11yFile } from '@atlassian/a11y-jest-testing/skip-file-decorator';

import { draggable } from '../../../../../src/adapter/element-adapter';
import { monitorForExternal } from '../../../../../src/adapter/monitor-for-external';
import { combine } from '../../../../../src/public-utils/combine';
import { appendToBody, getBubbleOrderedTree, getElements, nativeDrag, reset } from '../../../_util';

// This file exposes one or more accessibility violations. Testing is currently skipped but violations need to
// be fixed in a timely manner or result in escalation. Once all violations have been fixed, you can remove
// the next line and associated import. For more information, see go/afm-a11y-tooling:jest
skipAutoA11yFile();

afterEach(reset);

test('uncontrolled internal native drags should not trigger the external adapter', () => {
	const [draggableEl, A] = getBubbleOrderedTree();
	const [link] = getElements('a');
	// @ts-expect-error - TS18048 - Value may be undefined.
	link.href = '#hello';
	const ordered: string[] = [];

	// @ts-expect-error - TS18048/TS2345 - Value may be undefined.
	A.appendChild(link);
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(A),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: draggableEl,
			onDragStart: () => ordered.push('draggable:start'),
		}),
		monitorForExternal({
			onDragStart: () => ordered.push('monitor(external):start'),
		}),
	);

	nativeDrag.startInternal({
		// @ts-expect-error - TS2322 - Value may be undefined.
		target: link,
		items: [{ data: 'Plain text', type: 'text/plain' }],
	});

	expect(ordered).toEqual([]);

	cleanup();
});
