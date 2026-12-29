import { canScrollOnEdge } from '../../../src/shared/can-scroll-on-edge';

function makeOverflowElement({
	overflowX,
	overflowY,
}: {
	overflowX: string;
	overflowY: string;
}): HTMLDivElement {
	const el = document.createElement('div');
	el.style.overflowX = overflowX;
	el.style.overflowY = overflowY;

	Object.defineProperties(el, {
		clientWidth: { value: 100, configurable: true },
		scrollWidth: { value: 500, configurable: true },
		scrollLeft: { value: 50, configurable: true, writable: true },
		clientHeight: { value: 100, configurable: true },
		scrollHeight: { value: 500, configurable: true },
		scrollTop: { value: 50, configurable: true, writable: true },
	});

	document.body.appendChild(el);
	return el;
}

describe('canScrollOnEdge overflow-x / overflow-y hidden and clip', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	it.each(['hidden', 'clip'])('should return false for horizontal edges when overflow-x is %s', (overflowX) => {
		const el = makeOverflowElement({ overflowX, overflowY: 'auto' });

		expect(canScrollOnEdge.left(el)).toBe(false);
		expect(canScrollOnEdge.right(el)).toBe(false);
		expect(canScrollOnEdge.top(el)).toBe(true);
		expect(canScrollOnEdge.bottom(el)).toBe(true);
	});

	it.each(['hidden', 'clip'])('should return false for vertical edges when overflow-y is %s', (overflowY) => {
		const el = makeOverflowElement({ overflowX: 'auto', overflowY });

		expect(canScrollOnEdge.top(el)).toBe(false);
		expect(canScrollOnEdge.bottom(el)).toBe(false);
		expect(canScrollOnEdge.left(el)).toBe(true);
		expect(canScrollOnEdge.right(el)).toBe(true);
	});
});
