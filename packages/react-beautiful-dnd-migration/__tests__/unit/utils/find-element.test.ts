import { findElement, findElementAll, getElement } from '../../../src/utils/find-element';

describe('findElement / getSelector', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	it('should match only empty-string attribute value when value is ""', () => {
		const nonEmpty = document.createElement('div');
		nonEmpty.setAttribute('data-test-id', 'non-empty');
		const empty = document.createElement('div');
		empty.setAttribute('data-test-id', '');

		document.body.appendChild(nonEmpty);
		document.body.appendChild(empty);

		expect(findElement({ attribute: 'data-test-id', value: '' })).toBe(empty);
		expect(findElementAll({ attribute: 'data-test-id', value: '' })).toEqual([empty]);
		expect(getElement({ attribute: 'data-test-id', value: '' })).toBe(empty);
	});

	it('should return null when value is "" and only non-empty attribute values exist', () => {
		const nonEmpty = document.createElement('div');
		nonEmpty.setAttribute('data-test-id', 'item-1');
		document.body.appendChild(nonEmpty);

		expect(findElement({ attribute: 'data-test-id', value: '' })).toBeNull();
	});

	it('should match attribute existence when value is omitted', () => {
		const nonEmpty = document.createElement('div');
		nonEmpty.setAttribute('data-test-id', 'item-1');
		const empty = document.createElement('div');
		empty.setAttribute('data-test-id', '');

		document.body.appendChild(nonEmpty);
		document.body.appendChild(empty);

		expect(findElement({ attribute: 'data-test-id' })).toBe(nonEmpty);
		expect(findElementAll({ attribute: 'data-test-id' })).toEqual([nonEmpty, empty]);
	});
});
