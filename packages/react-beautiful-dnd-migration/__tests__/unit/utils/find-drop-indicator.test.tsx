import { customAttributes } from '../../../src/utils/attributes';
import { findDropIndicator } from '../../../src/utils/find-drop-indicator';

describe('findDropIndicator', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	it('should scope lookup to the provided contextId when multiple drop indicators exist', () => {
		const indicator1 = document.createElement('div');
		indicator1.setAttribute(customAttributes.dropIndicator, 'context-1');

		const indicator2 = document.createElement('div');
		indicator2.setAttribute(customAttributes.dropIndicator, 'context-2');

		document.body.appendChild(indicator1);
		document.body.appendChild(indicator2);

		expect(findDropIndicator('context-2')).toBe(indicator2);
		expect(findDropIndicator('context-1')).toBe(indicator1);
		expect(findDropIndicator('missing')).toBeNull();
		expect(findDropIndicator()).toBe(indicator1);
	});
});
