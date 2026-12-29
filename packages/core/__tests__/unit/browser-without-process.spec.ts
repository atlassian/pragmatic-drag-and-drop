import { draggable, dropTargetForElements } from '../../src/adapter/element-adapter';
import { combine } from '../../src/public-utils/combine';
import { appendToBody, getElements, reset, userEvent } from './_util';

afterEach(reset);

it('should not throw ReferenceError when global process is undefined', () => {
	const originalProcess = globalThis.process;

	try {
		// Simulate browser ESM / Web Component environments where `process` is not defined
		Object.defineProperty(globalThis, 'process', {
			value: undefined,
			configurable: true,
			writable: true,
		});

		jest.isolateModules(() => {
			const { isSafari } = require('../../src/util/is-safari');
			const { isFirefox } = require('../../src/util/is-firefox');
			const { isSafariOnIOS } = require('../../src/util/is-safari-on-ios');

			expect(() => isSafari()).not.toThrow();
			expect(() => isFirefox()).not.toThrow();
			expect(() => isSafariOnIOS()).not.toThrow();
		});

		const [A, target] = getElements('div');
		const cleanup = combine(
			// @ts-expect-error - TS2345 - Value may be undefined.
			appendToBody(A, target),
			// @ts-expect-error - TS2322 - Value may be undefined.
			draggable({ element: A }),
			// @ts-expect-error - TS2322 - Value may be undefined.
			dropTargetForElements({ element: target }),
		);

		// @ts-expect-error - TS2345 - Value may be undefined.
		expect(() => userEvent.lift(A)).not.toThrow();
		// @ts-expect-error - TS2345 - Value may be undefined.
		expect(() => userEvent.cancel(A)).not.toThrow();

		cleanup();
	} finally {
		Object.defineProperty(globalThis, 'process', {
			value: originalProcess,
			configurable: true,
			writable: true,
		});
	}
});
