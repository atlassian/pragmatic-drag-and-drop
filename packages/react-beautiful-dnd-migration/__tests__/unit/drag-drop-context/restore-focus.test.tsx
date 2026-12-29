import React from 'react';

import { act, fireEvent, render } from '@testing-library/react';

import { DragDropContext, Draggable, Droppable } from '../../../src';

describe('DragDropContext restoreFocusTo', () => {
	it('should restore focus to the previously focused drag handle rather than the dragged item', () => {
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
							<Draggable draggableId="item-2" index={1}>
								{(draggableProvided) => (
									<div
										ref={draggableProvided.innerRef}
										{...draggableProvided.draggableProps}
										{...draggableProvided.dragHandleProps}
										data-testid="item-2"
									>
										Item 2
									</div>
								)}
							</Draggable>
							{droppableProvided.placeholder}
						</div>
					)}
				</Droppable>
			</DragDropContext>,
		);

		const handle1 = getByTestId('item-1');
		const handle2 = getByTestId('item-2');

		const originalElementsFromPoint = document.elementsFromPoint;
		document.elementsFromPoint = () => [handle2];

		try {
			// Focus item-1's drag handle before pointer-dragging item-2
			handle1.focus();
			expect(document.activeElement).toBe(handle1);

			fireEvent.dragStart(handle2);
			act(() => {
				// @ts-expect-error - raf-stub
				requestAnimationFrame.step();
			});

			// End the drag on item-2
			fireEvent.dragEnd(handle2);
			// Step the focus restoration animation frame
			act(() => {
				// @ts-expect-error - raf-stub
				requestAnimationFrame.step();
			});

			expect(document.activeElement).toBe(handle1);
		} finally {
			document.elementsFromPoint = originalElementsFromPoint;
		}
	});

	it('should cancel pending focus restoration animation frame on unmount', () => {
		const onDragEnd = jest.fn();
		const cancelAnimationFrameSpy = jest.spyOn(window, 'cancelAnimationFrame');

		const { getByTestId, unmount } = render(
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

		const handle1 = getByTestId('item-1');
		const originalElementsFromPoint = document.elementsFromPoint;
		document.elementsFromPoint = () => [handle1];

		try {
			handle1.focus();
			fireEvent.dragStart(handle1);
			act(() => {
				// @ts-expect-error - raf-stub
				requestAnimationFrame.step();
			});

			fireEvent.dragEnd(handle1);

			// Unmount before the focus restoration RAF fires
			unmount();

			expect(cancelAnimationFrameSpy).toHaveBeenCalled();
		} finally {
			document.elementsFromPoint = originalElementsFromPoint;
			cancelAnimationFrameSpy.mockRestore();
		}
	});
});
