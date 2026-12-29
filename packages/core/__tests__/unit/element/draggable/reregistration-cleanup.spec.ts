import { fireEvent } from '@testing-library/dom';

import { combine } from '../../../../src/entry-point/combine';
import { draggable } from '../../../../src/entry-point/element/adapter';
import '../../../../src/entry-point/text-selection/adapter';
import { makeHoneyPotFix } from '../../../../src/honey-pot-fix/make-honey-pot-fix';
import { appendToBody, getElements, reset } from '../../_util';

afterEach(reset);

it('should not delete a newer draggable registration when a stale cleanup runs', () => {
	const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
	const [element] = getElements('div');
	const ordered: string[] = [];

	try {
		const firstCleanup = draggable({
			element,
			onDragStart: () => ordered.push('first:start'),
		});

		const secondCleanup = draggable({
			element,
			onDragStart: () => ordered.push('second:start'),
		});

		// Running the stale first cleanup must not remove the second registration from draggableRegistry
		firstCleanup();

		const cleanup = combine(appendToBody(element), secondCleanup);

		fireEvent.dragStart(element);
		// @ts-expect-error - raf-stub
		requestAnimationFrame.step();

		expect(ordered).toEqual(['second:start']);

		cleanup();
	} finally {
		warnSpy.mockRestore();
	}
});

it('should share a single ref-counted honeyPotFix pointermove listener across element and text-selection adapters', () => {
	const [el1] = getElements('div');
	const addSpy = jest.spyOn(window, 'addEventListener');
	const removeSpy = jest.spyOn(window, 'removeEventListener');

	try {
		// text-selection-adapter already bound the shared honeyPotFix on import;
		// registering draggable() must not attach a second pointermove listener.
		const cleanupElement = draggable({ element: el1 });
		expect(addSpy.mock.calls.filter(([type]) => type === 'pointermove')).toHaveLength(0);

		cleanupElement();
		expect(removeSpy.mock.calls.filter(([type]) => type === 'pointermove')).toHaveLength(0);

		// Directly verify ref-counted bindEvents() lifecycle on a fresh honeyPotFix instance
		const fix = makeHoneyPotFix();
		const unbind1 = fix.bindEvents();
		const unbind2 = fix.bindEvents();
		expect(addSpy.mock.calls.filter(([type]) => type === 'pointermove')).toHaveLength(1);

		unbind1();
		unbind1(); // idempotent
		expect(removeSpy.mock.calls.filter(([type]) => type === 'pointermove')).toHaveLength(0);

		unbind2();
		expect(removeSpy.mock.calls.filter(([type]) => type === 'pointermove')).toHaveLength(1);
	} finally {
		addSpy.mockRestore();
		removeSpy.mockRestore();
	}
});
