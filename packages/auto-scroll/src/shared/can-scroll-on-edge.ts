import type { Edge } from '../internal-types';

function isHorizontalNegativeScroll(element: Element): boolean {
	const view = element.ownerDocument?.defaultView ?? window;
	const style = view.getComputedStyle(element);
	const isFlex = style.display === 'flex' || style.display === 'inline-flex';
	const isRowReverse = isFlex && style.flexDirection === 'row-reverse';
	const isRtl = style.direction === 'rtl';
	return isRtl !== isRowReverse;
}

function isVerticalNegativeScroll(element: Element): boolean {
	const view = element.ownerDocument?.defaultView ?? window;
	const style = view.getComputedStyle(element);
	const isFlex = style.display === 'flex' || style.display === 'inline-flex';
	return isFlex && style.flexDirection === 'column-reverse';
}

export const canScrollOnEdge: {
	[key in Edge]: (element: Element) => boolean;
} = {
	// Notes:
	//
	// 🌏 Chrome 115.0: uses fractional units for `scrollLeft` and `scrollTop`
	//    (and fractional units don't reach true integer maximum when zoomed in / out)
	// 🍎 Safari 16.5.2: no fractional units
	// 🦊 Firefox 115.0: no fractional units
	//
	// In RTL containers (`direction: rtl`) and reverse-flex containers, scroll positions
	// start at `0` at the visual start edge and decrease negatively to `-(scrollSize - clientSize)`.

	// we have some scroll we can move upwards into
	top: (element) =>
		isVerticalNegativeScroll(element)
			? Math.abs(Math.floor(element.scrollTop)) + element.clientHeight < element.scrollHeight
			: element.scrollTop > 0,
	// We have some scroll we can move rightwards into
	right: (element) =>
		isHorizontalNegativeScroll(element)
			? element.scrollLeft < 0
			: Math.ceil(element.scrollLeft) + element.clientWidth < element.scrollWidth,
	// We have some scroll we can move downwards into
	bottom: (element) =>
		isVerticalNegativeScroll(element)
			? element.scrollTop < 0
			: Math.ceil(element.scrollTop) + element.clientHeight < element.scrollHeight,
	// we have some scroll we can move leftwards into
	left: (element) =>
		isHorizontalNegativeScroll(element)
			? Math.abs(Math.floor(element.scrollLeft)) + element.clientWidth < element.scrollWidth
			: element.scrollLeft > 0,
};
