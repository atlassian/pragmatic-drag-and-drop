import React from 'react';
import { renderToString } from 'react-dom/server';

import { act, render } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';

import { DragHandleButton } from '../../src/drag-handle-button';
import { DragHandleButtonBase } from '../../src/drag-handle-button-base';

const mockIconSpy = jest.fn(
	({ color, label, spacing, size }: { color?: string; label?: string; spacing?: string; size?: string }) => (
		<span
			data-testid="mock-drag-handle-icon"
			data-color={color ?? ''}
			data-label={label ?? ''}
			data-spacing={spacing ?? ''}
			data-size={size ?? ''}
		/>
	),
);

jest.mock('@atlaskit/icon/core/drag-handle-vertical', () => ({
	__esModule: true,
	default: (props: { color?: string; label?: string; spacing?: string; size?: string }) =>
		mockIconSpy(props),
}));

const SAFARI_UA =
	'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15';
const CHROME_UA =
	'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

describe('DragHandleButtonBase & DragHandleButton', () => {
	const originalUserAgentDescriptor = Object.getOwnPropertyDescriptor(
		window.navigator,
		'userAgent',
	);

	function setUserAgent(ua: string) {
		Object.defineProperty(window.navigator, 'userAgent', {
			value: ua,
			configurable: true,
		});
	}

	afterEach(() => {
		mockIconSpy.mockClear();
		if (originalUserAgentDescriptor) {
			Object.defineProperty(window.navigator, 'userAgent', originalUserAgentDescriptor);
		}
	});

	it('should not cause an SSR hydration mismatch on Safari and should apply tabIndex=0 after mount', () => {
		// Simulate server render where userAgent is not Safari
		setUserAgent('');
		const serverHtml = renderToString(
			<DragHandleButtonBase testId="handle">Drag</DragHandleButtonBase>,
		);

		const container = document.createElement('div');
		container.innerHTML = serverHtml;
		document.body.appendChild(container);

		const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

		// Simulate Safari client hydration
		setUserAgent(SAFARI_UA);
		let root: ReturnType<typeof hydrateRoot> | undefined;
		try {
			act(() => {
				root = hydrateRoot(
					container,
					<DragHandleButtonBase testId="handle">Drag</DragHandleButtonBase>,
				);
			});

			// No hydration mismatch warning should be logged
			expect(consoleErrorSpy).not.toHaveBeenCalled();

			// After mount effect runs on Safari, tabIndex should be 0
			const button = container.querySelector('button');
			expect(button).not.toBeNull();
			expect(button?.getAttribute('tabindex')).toBe('0');
		} finally {
			act(() => {
				root?.unmount();
			});
			container.remove();
			consoleErrorSpy.mockRestore();
		}
	});

	it('should not add tabIndex on non-Safari browsers unless explicitly provided', () => {
		setUserAgent(CHROME_UA);
		const { getByTestId } = render(
			<DragHandleButtonBase testId="handle">Drag</DragHandleButtonBase>,
		);

		expect(getByTestId('handle').hasAttribute('tabindex')).toBe(false);
	});

	it('should allow consumer tabIndex to override Safari default', () => {
		setUserAgent(SAFARI_UA);
		const { getByTestId } = render(
			<DragHandleButtonBase testId="handle" tabIndex={-1}>
				Drag
			</DragHandleButtonBase>,
		);

		expect(getByTestId('handle').getAttribute('tabindex')).toBe('-1');
	});

	it('should pass color="currentColor" to DragHandleVerticalIcon in DragHandleButton', () => {
		render(<DragHandleButton label="Reorder item" isSelected />);

		expect(mockIconSpy).toHaveBeenCalledWith(
			expect.objectContaining({
				color: 'currentColor',
				label: 'Reorder item',
				spacing: 'spacious',
				size: 'small',
			}),
		);
	});
});
