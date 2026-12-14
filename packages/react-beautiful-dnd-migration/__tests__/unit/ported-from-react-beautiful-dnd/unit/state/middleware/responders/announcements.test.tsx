import React from 'react';

import { fireEvent, render, type RenderResult } from '@testing-library/react';
// eslint-disable-next-line @atlaskit/platform/no-unsafe-react-apis -- React 19 migration compatibility
import type { DragStart, DragUpdate, ResponderProvided } from 'react-beautiful-dnd';
import invariant from 'tiny-invariant';

import { skipAutoA11yFile } from '@atlassian/a11y-jest-testing/skip-file-decorator';

import * as liveRegion from '../../../../../../../src/drag-drop-context/live-region';
import * as screenReader from '../../../../../../../src/drag-drop-context/screen-reader';
import { Board } from '../../../../../_utils/board';
import { keyboard } from '../../../integration/_utils/controls';
import { isDragging } from '../../../integration/_utils/helpers';

// This file exposes one or more accessibility violations. Testing is currently skipped but violations need to
// be fixed in a timely manner or result in escalation. Once all violations have been fixed, you can remove
// the next line and associated import. For more information, see go/afm-a11y-tooling:jest
skipAutoA11yFile();

const { getDefaultMessage } = screenReader;

const announce = jest.spyOn(liveRegion, 'announce');

beforeAll(() => {
	/**
	 * Jest does not implement `scrollIntoView` so we have to mock it.
	 */
	HTMLElement.prototype.scrollIntoView = jest.fn();
});

jest.useFakeTimers();

type Case = {
	responder: 'onDragStart' | 'onDragUpdate' | 'onDragEnd';
	description?: string;
	execute: (renderResult: RenderResult) => void;
	defaultMessage: string;
};

function getDragStart(): DragStart {
	return {
		draggableId: 'A0',
		mode: 'SNAP',
		type: 'DEFAULT',
		source: {
			droppableId: 'A',
			index: 0,
		},
	};
}

const moveForwardUpdate: DragUpdate = {
	...getDragStart(),
	destination: {
		droppableId: 'A',
		index: 1,
	},
	combine: null,
};

const start = ({ getByTestId }: RenderResult) => {
	const handle = getByTestId('A0');
	keyboard.lift(handle);

	expect(isDragging(handle)).toBe(true);

	// release async responder
	jest.runOnlyPendingTimers();
};

const update = ({ getByTestId }: RenderResult) => {
	const handle = getByTestId('A0');
	fireEvent.keyDown(handle, { key: 'ArrowDown' });

	// release async responder
	jest.runOnlyPendingTimers();
};

const end = ({ getByTestId }: RenderResult) => {
	const handle = getByTestId('A0');
	fireEvent.keyDown(handle, { key: ' ' });
};

const cases: Case[] = [
	{
		responder: 'onDragStart',
		execute: (renderResult: RenderResult) => {
			start(renderResult);
		},
		defaultMessage: getDefaultMessage('onDragStart', getDragStart()),
	},
	{
		responder: 'onDragUpdate',
		description: 'a reorder update',
		execute: (renderResult: RenderResult) => {
			start(renderResult);
			update(renderResult);
		},
		defaultMessage: getDefaultMessage('onDragUpdate', moveForwardUpdate),
	},
	{
		responder: 'onDragEnd',
		execute: (renderResult: RenderResult) => {
			start(renderResult);
			update(renderResult);
			end(renderResult);
		},
		defaultMessage: getDefaultMessage('onDragEnd', {
			...moveForwardUpdate,
			reason: 'DROP',
		}),
	},
];

cases.forEach((current: Case) => {
	describe(`for responder: ${current.responder}${
		current.description ? `: ${current.description}` : ''
	}`, () => {
		beforeEach(() => {
			announce.mockClear();
		});

		it('should announce with the default message if no responder is provided', () => {
			// This test is not relevant for onDragEnd as it must always be provided
			if (current.responder === 'onDragEnd') {
				expect(true).toBe(true);
				return;
			}

			const renderResult = render(<Board />);

			current.execute(renderResult);
			expect(announce).toHaveBeenCalledWith(current.defaultMessage);
		});

		it('should announce with the default message if the responder does not announce', () => {
			const responders = {
				[current.responder]() {},
			};
			const renderResult = render(<Board {...responders} />);

			current.execute(renderResult);
			expect(announce).toHaveBeenCalledWith(current.defaultMessage);
		});

		it('should not announce twice if the responder makes an announcement', () => {
			const responders = {
				[current.responder]: jest.fn((data: any, provided: ResponderProvided) => {
					provided.announce('hello');
				}),
			};
			const renderResult = render(<Board {...responders} />);

			current.execute(renderResult);

			expect(announce).toHaveBeenCalledWith('hello');
			expect(announce).not.toHaveBeenCalledWith(current.defaultMessage);
		});

		it('should prevent async announcements', () => {
			const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});

			let provided: ResponderProvided;
			const responders = {
				[current.responder]: jest.fn((data: any, supplied: ResponderProvided) => {
					announce.mockReset();
					provided = supplied;
				}),
			};

			const renderResult = render(<Board {...responders} />);

			current.execute(renderResult);

			// We did not announce so it would have been called with the default message
			expect(announce).toHaveBeenCalledWith(current.defaultMessage);
			expect(announce).toHaveBeenCalledTimes(1);
			expect(warn).not.toHaveBeenCalled();
			announce.mockReset();

			// perform an async message
			setTimeout(() => provided.announce('async message'));
			jest.runOnlyPendingTimers();

			expect(announce).not.toHaveBeenCalled();
			expect(warn).toHaveBeenCalled();

			// cleanup
			warn.mockRestore();
		});

		it('should prevent multiple announcement calls from a consumer', () => {
			const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});

			let provided: ResponderProvided;
			const responders = {
				[current.responder]: jest.fn((data: any, supplied: ResponderProvided) => {
					announce.mockReset();
					provided = supplied;
					provided.announce('hello');
				}),
			};

			const renderResult = render(<Board {...responders} />);

			current.execute(renderResult);

			expect(announce).toHaveBeenCalledWith('hello');
			expect(announce).toHaveBeenCalledTimes(1);
			expect(warn).not.toHaveBeenCalled();
			announce.mockReset();

			// perform another announcement
			invariant(provided!, 'provided is not set');
			provided.announce('another one');

			expect(announce).not.toHaveBeenCalled();
			expect(warn).toHaveBeenCalled();

			warn.mockRestore();
		});

		if (current.responder === 'onDragEnd') {
			/**
			 * Running A11Y test only for one case to avoid redundancy and last case only as other tests using
			 * `runOnlyPendingTimers` would fail with another async test.
			 */
			it('should capture and report a11y violations', async () => {
				const { container } = render(<Board />);

				await expect(container).toBeAccessible();
			});
		}
	});
});
