import { draggable } from '../../../../src/adapter/element-adapter';
import { combine } from '../../../../src/public-utils/combine';
import { formatURLsForExternal } from '../../../../src/public-utils/element/format-urls-for-external';
import { appendToBody, getElements, reset } from '../../_util';

afterEach(reset);

it('should allow the ability to add multiple urls to a drag', () => {
	const [A] = getElements('div');
	const ordered: string[] = [];

	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(A),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: A,
			onGenerateDragPreview: () => ordered.push('preview'),
			getInitialDataForExternal: () => ({
				'text/uri-list': formatURLsForExternal([
					'https://atlassian.design/',
					'https://domevents.dev/',
				]),
			}),
		}),
	);

	const event = new DragEvent('dragstart', { bubbles: true });

	// @ts-expect-error - TS18048 - Value may be undefined.
	A.dispatchEvent(event);

	expect(ordered).toEqual(['preview']);
	expect(event.dataTransfer?.types.includes('text/uri-list')).toBe(true);
	expect(event.dataTransfer?.getData('text/uri-list')).toBe(
		'https://atlassian.design/\r\nhttps://domevents.dev/',
	);

	cleanup();
});
