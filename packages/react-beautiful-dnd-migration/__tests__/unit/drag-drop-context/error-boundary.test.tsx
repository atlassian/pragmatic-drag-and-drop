import React from 'react';

import { render } from '@testing-library/react';

const monitorCalls: unknown[] = [];

jest.mock('@atlaskit/pragmatic-drag-and-drop/adapter/element-adapter', () => {
	const actual = jest.requireActual('@atlaskit/pragmatic-drag-and-drop/adapter/element-adapter');
	return {
		...actual,
		monitorForElements: (...args: unknown[]) => {
			monitorCalls.push(args);
			return actual.monitorForElements(...args);
		},
	};
});

import { ErrorBoundary } from '../../../src/drag-drop-context/error-boundary';
import type { DragController } from '../../../src/drag-drop-context/types';

describe('ErrorBoundary', () => {
	beforeEach(() => {
		monitorCalls.length = 0;
	});

	it('should return null from getDerivedStateFromError instead of undefined', () => {
		expect(ErrorBoundary.getDerivedStateFromError()).toBeNull();
	});

	it('should not register an unused monitorForElements subscription', () => {
		const dragController: DragController = {
			getDragState: () => ({ isDragging: false }),
			startDrag: jest.fn(),
			updateDrag: jest.fn(),
			stopDrag: jest.fn(),
		};

		render(
			<ErrorBoundary contextId="ctx-1" dragController={dragController}>
				<div>Child</div>
			</ErrorBoundary>,
		);

		expect(monitorCalls.length).toBe(0);
	});
});
