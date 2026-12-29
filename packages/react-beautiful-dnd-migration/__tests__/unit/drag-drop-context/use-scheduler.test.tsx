import React from 'react';

import { render } from '@testing-library/react';

import { useScheduler } from '../../../src/drag-drop-context/use-scheduler';

describe('useScheduler', () => {
	beforeEach(() => {
		jest.useFakeTimers();
	});

	afterEach(() => {
		jest.useRealTimers();
	});

	it('should cancel pending scheduled callbacks on unmount', () => {
		const callback = jest.fn();
		let scheduleFn: ((cb: () => void) => void) | null = null;

		function TestComponent() {
			const { schedule } = useScheduler();
			scheduleFn = schedule;
			return null;
		}

		const { unmount } = render(<TestComponent />);

		scheduleFn?.(callback);
		unmount();

		jest.runAllTimers();
		expect(callback).not.toHaveBeenCalled();
	});

	it('should still flush scheduled callbacks synchronously when flush() is called', () => {
		const callback = jest.fn();
		let schedulerRef: ReturnType<typeof useScheduler> | null = null;

		function TestComponent() {
			schedulerRef = useScheduler();
			return null;
		}

		render(<TestComponent />);
		schedulerRef?.schedule(callback);
		schedulerRef?.flush();

		expect(callback).toHaveBeenCalledTimes(1);
	});
});
