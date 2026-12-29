describe('count-events-for-safari', () => {
	const originalNodeEnv = process.env.NODE_ENV;
	const originalUserAgent = navigator.userAgent;

	afterEach(() => {
		process.env.NODE_ENV = originalNodeEnv;
		Object.defineProperty(navigator, 'userAgent', {
			value: originalUserAgent,
			configurable: true,
		});
	});

	function loadSafariCounter() {
		process.env.NODE_ENV = 'development';
		Object.defineProperty(navigator, 'userAgent', {
			value:
				'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15',
			configurable: true,
		});

		let symbols!: { isLeavingWindow: symbol; isEnteringWindow: symbol };
		jest.isolateModules(() => {
			({ symbols } = require('../../../src/util/changing-window/count-events-for-safari'));
		});
		return symbols;
	}

	it('should not let enterCount go negative on spurious dragleave events', () => {
		const symbols = loadSafariCounter();

		// Spurious dragleave while not over window
		window.dispatchEvent(new DragEvent('dragleave', { bubbles: true }));

		// Subsequent external dragenter must still be marked as entering window
		const enterEvent = new DragEvent('dragenter', { bubbles: true });
		window.dispatchEvent(enterEvent);

		expect(Object.prototype.hasOwnProperty.call(enterEvent, symbols.isEnteringWindow)).toBe(true);

		// Clean up state
		window.dispatchEvent(new DragEvent('drop', { bubbles: true }));
	});

	it('should reset stuck state via broken drag detection (pointerdown)', () => {
		const symbols = loadSafariCounter();

		// External drag enters window and never receives matching dragleave/drop/dragend
		const firstEnter = new DragEvent('dragenter', { bubbles: true });
		window.dispatchEvent(firstEnter);
		expect(Object.prototype.hasOwnProperty.call(firstEnter, symbols.isEnteringWindow)).toBe(true);

		// User clicks in the window after the broken drag ended externally
		window.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));

		// Next external dragenter must be recognized as entering the window again
		const secondEnter = new DragEvent('dragenter', { bubbles: true });
		window.dispatchEvent(secondEnter);
		expect(Object.prototype.hasOwnProperty.call(secondEnter, symbols.isEnteringWindow)).toBe(true);

		// Clean up state
		window.dispatchEvent(new DragEvent('drop', { bubbles: true }));
	});
});
