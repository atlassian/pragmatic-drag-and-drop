import { preserveOffsetOnSource } from '../../../../src/public-utils/element/custom-native-drag-preview/preserve-offset-on-source';
import { getDefaultInput } from '../../_util';

function makeElementWithRect(rect: DOMRectInit): HTMLElement {
	const element = document.createElement('div');
	element.getBoundingClientRect = () => DOMRect.fromRect(rect);
	return element;
}

it('should preserve offset when pointer is within source and container bounds', () => {
	const source = makeElementWithRect({ x: 100, y: 200, width: 100, height: 50 });
	const container = makeElementWithRect({ x: 0, y: 0, width: 80, height: 40 });

	const getOffset = preserveOffsetOnSource({
		element: source,
		input: getDefaultInput({ clientX: 130, clientY: 215 }),
	});

	expect(getOffset({ container })).toEqual({ x: 30, y: 15 });
});

it('should clamp offset to container dimensions when offset exceeds container size', () => {
	const source = makeElementWithRect({ x: 100, y: 200, width: 200, height: 100 });
	const container = makeElementWithRect({ x: 0, y: 0, width: 50, height: 30 });

	const getOffset = preserveOffsetOnSource({
		element: source,
		input: getDefaultInput({ clientX: 250, clientY: 280 }),
	});

	expect(getOffset({ container })).toEqual({ x: 50, y: 30 });
});

it('should clamp offset to 0 when pointer is left or above sourceRect', () => {
	const source = makeElementWithRect({ x: 100, y: 200, width: 100, height: 50 });
	const container = makeElementWithRect({ x: 0, y: 0, width: 80, height: 40 });

	const getOffset = preserveOffsetOnSource({
		element: source,
		input: getDefaultInput({ clientX: 80, clientY: 170 }),
	});

	expect(getOffset({ container })).toEqual({ x: 0, y: 0 });
});
