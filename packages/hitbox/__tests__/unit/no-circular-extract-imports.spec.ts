import type { Input } from '@atlaskit/pragmatic-drag-and-drop/internal-types';

import { attachClosestEdge } from '../../src/attach-closest-edge';
import { extractClosestEdge } from '../../src/extract-closest-edge';

function getDefaultInput(overrides: Partial<Input> = {}): Input {
	return {
		altKey: false,
		button: 0,
		buttons: 0,
		ctrlKey: false,
		metaKey: false,
		shiftKey: false,
		clientX: 0,
		clientY: 0,
		pageX: 0,
		pageY: 0,
		...overrides,
	};
}

describe('hitbox architecture: zero-allocation attachClosestEdge and acyclic extract imports (#341)', () => {
	it('should find closest edge without allocating/sorting arrays via Array.prototype.sort', () => {
		const sortSpy = jest.spyOn(Array.prototype, 'sort');
		const el = document.createElement('div');
		el.getBoundingClientRect = () => DOMRect.fromRect({ x: 0, y: 0, width: 100, height: 100 });

		try {
			const data = attachClosestEdge(
				{},
				{
					element: el,
					input: getDefaultInput({ clientX: 50, clientY: 90 }),
					allowedEdges: ['top', 'right', 'bottom', 'left'],
				},
			);

			expect(extractClosestEdge(data)).toBe('bottom');
			expect(sortSpy).not.toHaveBeenCalled();

			// Empty allowedEdges returns null
			const emptyData = attachClosestEdge(
				{},
				{
					element: el,
					input: getDefaultInput({ clientX: 50, clientY: 90 }),
					allowedEdges: [],
				},
			);
			expect(extractClosestEdge(emptyData)).toBeNull();
		} finally {
			sortSpy.mockRestore();
		}
	});

	it('should allow loading extractClosestEdge without pulling in attach-closest-edge', () => {
		let loadedAttach = false;
		jest.isolateModules(() => {
			jest.doMock('../../src/attach-closest-edge', () => {
				loadedAttach = true;
				return {};
			});
			const mod = require('../../src/extract-closest-edge');
			expect(typeof mod.extractClosestEdge).toBe('function');
		});

		expect(loadedAttach).toBe(false);
	});
});
