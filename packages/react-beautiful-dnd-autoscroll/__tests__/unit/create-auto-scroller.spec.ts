import type { Input } from '@atlaskit/pragmatic-drag-and-drop/internal-types';

import { createAutoScroller } from '../../src/createAutoScroller';

const makeInput = (overrides: Partial<Input> = {}): Input => ({
	altKey: false,
	button: 0,
	buttons: 0,
	ctrlKey: false,
	metaKey: false,
	shiftKey: false,
	clientX: 500,
	clientY: 760,
	pageX: 500,
	pageY: 760,
	...overrides,
});

describe('createAutoScroller', () => {
	it('should cancel any existing rAF loop when start() is called twice without stop()', () => {
		const originalElementsFromPoint = document.elementsFromPoint;
		document.elementsFromPoint = () => [];

		const stepRaf = (window.requestAnimationFrame as unknown as { step: () => void }).step;
		const cancelSpy = jest.spyOn(window, 'cancelAnimationFrame');
		const rafSpy = jest.spyOn(window, 'requestAnimationFrame');

		const scroller = createAutoScroller();

		try {
			scroller.start({ input: makeInput() });
			const callsAfterFirstStart = rafSpy.mock.calls.length;

			// Calling start() again must cancel the previous loop before starting a new one
			scroller.start({ input: makeInput() });
			expect(cancelSpy).toHaveBeenCalledTimes(1);

			// Stopping should halt all loops so stepping a frame schedules no further rAFs
			scroller.stop();
			const callsBeforeStep = rafSpy.mock.calls.length;
			stepRaf();
			expect(rafSpy.mock.calls.length).toBe(callsBeforeStep);
			expect(callsAfterFirstStart).toBeGreaterThan(0);
		} finally {
			scroller.stop();
			document.elementsFromPoint = originalElementsFromPoint;
			cancelSpy.mockRestore();
			rafSpy.mockRestore();
		}
	});

	it('should call window.scrollBy with behavior: "instant"', () => {
		const originalScrollHeight = Object.getOwnPropertyDescriptor(
			document.documentElement,
			'scrollHeight',
		);
		const originalInnerHeight = Object.getOwnPropertyDescriptor(window, 'innerHeight');
		const originalInnerWidth = Object.getOwnPropertyDescriptor(window, 'innerWidth');

		Object.defineProperty(document.documentElement, 'scrollHeight', {
			value: 5000,
			configurable: true,
		});
		Object.defineProperty(window, 'innerHeight', {
			value: 768,
			configurable: true,
		});
		Object.defineProperty(window, 'innerWidth', {
			value: 1024,
			configurable: true,
		});

		const scrollBySpy = jest.fn();
		const originalWindowScrollBy = window.scrollBy;
		window.scrollBy = scrollBySpy;

		const scroller = createAutoScroller();
		try {
			scroller.start({ input: makeInput({ clientX: 500, clientY: 765 }) });
			// @ts-expect-error - raf-stub
			requestAnimationFrame.step();

			expect(scrollBySpy).toHaveBeenCalledWith(
				expect.objectContaining({
					behavior: 'instant',
				}),
			);
		} finally {
			scroller.stop();
			window.scrollBy = originalWindowScrollBy;
			if (originalScrollHeight) {
				Object.defineProperty(document.documentElement, 'scrollHeight', originalScrollHeight);
			}
			if (originalInnerHeight) {
				Object.defineProperty(window, 'innerHeight', originalInnerHeight);
			}
			if (originalInnerWidth) {
				Object.defineProperty(window, 'innerWidth', originalInnerWidth);
			}
		}
	});
});
