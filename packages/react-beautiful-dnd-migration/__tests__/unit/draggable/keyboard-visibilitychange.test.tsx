import React from 'react';

import { fireEvent, render } from '@testing-library/react';

import { DragDropContext, Draggable, Droppable } from '../../../src';

describe('keyboard drag visibilitychange cancellation', () => {
	it('should cancel an active keyboard drag when visibilitychange fires on document', () => {
		const onDragEnd = jest.fn();

		const { getByTestId } = render(
			<DragDropContext onDragEnd={onDragEnd}>
				<Droppable droppableId="list-1">
					{(droppableProvided) => (
						<div ref={droppableProvided.innerRef} {...droppableProvided.droppableProps}>
							<Draggable draggableId="item-1" index={0}>
								{(draggableProvided) => (
									<div
										ref={draggableProvided.innerRef}
										{...draggableProvided.draggableProps}
										{...draggableProvided.dragHandleProps}
										data-testid="item-1"
									>
										Item 1
									</div>
								)}
							</Draggable>
							{droppableProvided.placeholder}
						</div>
					)}
				</Droppable>
			</DragDropContext>,
		);

		const handle = getByTestId('item-1');

		// Start a keyboard drag with Space
		fireEvent.keyDown(handle, { key: ' ' });

		// Per the Page Visibility API spec, visibilitychange fires on document with bubbles: false
		fireEvent(document, new Event('visibilitychange', { bubbles: false }));

		expect(onDragEnd).toHaveBeenCalledTimes(1);
		expect(onDragEnd).toHaveBeenCalledWith(
			expect.objectContaining({
				draggableId: 'item-1',
				reason: 'CANCEL',
			}),
			expect.anything(),
		);
	});
});
