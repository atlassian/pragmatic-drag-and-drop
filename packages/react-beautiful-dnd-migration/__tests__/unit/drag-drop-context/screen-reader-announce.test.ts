import type { DragStart } from 'react-beautiful-dnd';

import { getProvided } from '../../../src/drag-drop-context/screen-reader';

const sampleStart: DragStart = {
	draggableId: 'item-1',
	type: 'DEFAULT',
	source: { droppableId: 'list-1', index: 0 },
	mode: 'SNAP',
};

describe('screen-reader provided.announce()', () => {
	it('should not overwrite the first announcement when announce() is called twice', () => {
		const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

		const { provided, getMessage } = getProvided('onDragStart', sampleStart);

		provided.announce('first message');
		provided.announce('second message');

		expect(getMessage()).toBe('first message');
		warnSpy.mockRestore();
	});

	it('should treat an explicit empty-string announcement as already set', () => {
		const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

		const { provided, getMessage } = getProvided('onDragStart', sampleStart);

		provided.announce('');
		provided.announce('second message');

		expect(getMessage()).toBe('');
		warnSpy.mockRestore();
	});

	it('should ignore announcements made after getMessage() has expired', () => {
		const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

		const { provided, getMessage } = getProvided('onDragStart', sampleStart);

		const initial = getMessage();
		provided.announce('too late');

		expect(getMessage()).toBe(initial);
		warnSpy.mockRestore();
	});
});
