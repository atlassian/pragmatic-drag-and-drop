import React from 'react';

import { fireEvent, render } from '@testing-library/react';

import { DragDropContext, Draggable, Droppable } from '../../../src';

describe('Draggable canDrag guard while dragging', () => {
	it('should prevent starting a pointer drag on a draggable that is already dragging under default props', () => {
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

		const originalElementsFromPoint = document.elementsFromPoint;
		document.elementsFromPoint = () => [handle];

		try {
			// Start an active keyboard drag on item-1 (isDragging becomes true)
			fireEvent.keyDown(handle, { key: ' ' });

			// Attempting to start a pointer drag while already dragging must be prevented
			const dragStartEvent = new DragEvent('dragstart', {
				bubbles: true,
				cancelable: true,
			});
			fireEvent(handle, dragStartEvent);

			expect(dragStartEvent.defaultPrevented).toBe(true);

			// Clean up active keyboard drag
			fireEvent.keyDown(window, { key: 'Escape' });
		} finally {
			document.elementsFromPoint = originalElementsFromPoint;
		}
	});
});
