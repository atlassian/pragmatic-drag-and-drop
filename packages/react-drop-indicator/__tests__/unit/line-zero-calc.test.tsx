import React from 'react';

import { render } from '@testing-library/react';

import { Line } from '../../src/internal/line';

describe('Line unitless zero normalization in calc()', () => {
	it('should normalize unitless gap="0" and indent="0" to "0px" inside calc()', () => {
		const { container } = render(<Line edge="top" gap="0" indent="0" type="terminal" />);
		const el = container.firstElementChild as HTMLElement;

		expect(el.style.getPropertyValue('--main-axis-offset')).toContain('0px + var(--stroke-width)');
		expect(el.style.getPropertyValue('--line-main-axis-start')).toBe(
			'calc(var(--terminal-radius) + 0px)',
		);
	});

	it('should normalize unitless indent="0" for terminal-no-bleed', () => {
		const { container } = render(<Line edge="top" gap="8px" indent="0" type="terminal-no-bleed" />);
		const el = container.firstElementChild as HTMLElement;

		expect(el.style.getPropertyValue('--main-axis-offset')).toContain('8px + var(--stroke-width)');
		expect(el.style.getPropertyValue('--line-main-axis-start')).toBe(
			'calc(var(--terminal-diameter) + 0px)',
		);
	});
});
