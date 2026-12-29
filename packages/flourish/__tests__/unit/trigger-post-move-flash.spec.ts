import { triggerPostMoveFlash } from '../../src/trigger-post-move-flash';

describe('triggerPostMoveFlash', () => {
	const originalMatchMedia = window.matchMedia;

	afterEach(() => {
		Object.defineProperty(window, 'matchMedia', {
			value: originalMatchMedia,
			configurable: true,
			writable: true,
		});
	});

	it('should not throw when element.animate is unavailable (e.g. JSDOM)', () => {
		const element = document.createElement('div');
		// JSDOM does not implement Element.prototype.animate
		expect(typeof element.animate).toBe('undefined');
		expect(() => triggerPostMoveFlash(element)).not.toThrow();
	});

	it('should skip animation when prefers-reduced-motion: reduce is active', () => {
		const element = document.createElement('div');
		const animateSpy = jest.fn();
		element.animate = animateSpy;

		Object.defineProperty(window, 'matchMedia', {
			value: jest.fn().mockImplementation((query: string) => ({
				matches: query === '(prefers-reduced-motion: reduce)',
			})),
			configurable: true,
			writable: true,
		});

		triggerPostMoveFlash(element);
		expect(animateSpy).not.toHaveBeenCalled();
	});

	it('should animate with a fallback color when reduced motion is not enabled', () => {
		const element = document.createElement('div');
		const animateSpy = jest.fn();
		element.animate = animateSpy;

		Object.defineProperty(window, 'matchMedia', {
			value: jest.fn().mockImplementation(() => ({
				matches: false,
			})),
			configurable: true,
			writable: true,
		});

		triggerPostMoveFlash(element);
		expect(animateSpy).toHaveBeenCalledTimes(1);
		const [keyframes] = animateSpy.mock.calls[0];
		expect(keyframes[0].backgroundColor).toContain('#E9F2FF');
	});
});
