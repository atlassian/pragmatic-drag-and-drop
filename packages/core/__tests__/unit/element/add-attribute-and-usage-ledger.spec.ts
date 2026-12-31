import { register } from '../../../src/ledger/usage-ledger';
import { addAttribute } from '../../../src/util/add-attribute';

describe('addAttribute', () => {
	it('should restore a pre-existing attribute value on cleanup', () => {
		const img = document.createElement('img');
		img.setAttribute('draggable', 'false');

		const cleanup = addAttribute(img, { attribute: 'draggable', value: 'true' });
		expect(img.getAttribute('draggable')).toBe('true');

		cleanup();
		expect(img.getAttribute('draggable')).toBe('false');
	});

	it('should remove the attribute on cleanup when it did not previously exist', () => {
		const div = document.createElement('div');
		expect(div.hasAttribute('draggable')).toBe(false);

		const cleanup = addAttribute(div, { attribute: 'draggable', value: 'true' });
		expect(div.getAttribute('draggable')).toBe('true');

		cleanup();
		expect(div.hasAttribute('draggable')).toBe(false);
	});
});

describe('usage-ledger register()', () => {
	it('should be idempotent when unregister is called multiple times', () => {
		const unmount = jest.fn();
		const mount = jest.fn(() => unmount);

		const unregister1 = register({ typeKey: 'element', mount });
		const unregister2 = register({ typeKey: 'element', mount });

		expect(mount).toHaveBeenCalledTimes(1);

		// Calling unregister1 twice must not decrement usageCount twice and unmount early
		unregister1();
		unregister1();

		expect(unmount).not.toHaveBeenCalled();

		unregister2();
		expect(unmount).toHaveBeenCalledTimes(1);
	});
});
