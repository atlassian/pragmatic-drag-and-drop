import { dropTargetForExternal } from '../../../../src/adapter/drop-target-for-external';
import { dropTargetForElements } from '../../../../src/adapter/element-adapter';
import { getElements, reset } from '../../_util';

let warn: jest.SpyInstance;

beforeEach(() => {
	warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
	reset();
});

afterEach(() => {
	warn.mockRestore();
});

it('should warn if registering two drop targets of the same type on an element', () => {
	const [A] = getElements('div');

	const unbind1 = dropTargetForElements({
		// @ts-expect-error - TS2322 - Value may be undefined.
		element: A,
	});

	expect(warn).not.toHaveBeenCalled();

	const unbind2 = dropTargetForElements({
		// @ts-expect-error - TS2322 - Value may be undefined.
		element: A,
	});

	expect(warn).toHaveBeenCalled();

	unbind1();
	unbind2();
});

it('should not warn if registering two drop targets of different types on an element', () => {
	const [A] = getElements('div');

	const unbind1 = dropTargetForElements({
		// @ts-expect-error - TS2322 - Value may be undefined.
		element: A,
	});

	expect(warn).not.toHaveBeenCalled();

	const unbind2 = dropTargetForExternal({
		// @ts-expect-error - TS2322 - Value may be undefined.
		element: A,
	});

	expect(warn).not.toHaveBeenCalled();

	unbind1();
	unbind2();
});

// this can mess with detecting when entering / leaving an iframe
it('should warn if registering an iframe element as a drop target', () => {
	const [iframe] = getElements('iframe');

	const unbind = dropTargetForElements({
		// @ts-expect-error - TS2322 - Value may be undefined.
		element: iframe,
	});

	expect(warn).toHaveBeenCalled();

	unbind();
});
