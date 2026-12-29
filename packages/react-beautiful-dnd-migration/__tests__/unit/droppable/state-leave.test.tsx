import React, { useState } from 'react';

import { act, fireEvent, render } from '@testing-library/react';
import type { DroppableStateSnapshot } from 'react-beautiful-dnd';

import { DragDropContext, Draggable, Droppable } from '../../../src';

describe('Droppable onDragLeave state', () => {
	it('should preserve draggingFromThisWith when leaving a droppable whose destination is already null', () => {
		const onDragEnd = jest.fn();
		let list1Snapshot: DroppableStateSnapshot | null = null;
		let disableList1: (() => void) | null = null;

		function App() {
			const [isDropDisabled, setIsDropDisabled] = useState(false);
			disableList1 = () => setIsDropDisabled(true);

			return (
				<DragDropContext onDragEnd={onDragEnd}>
					<Droppable droppableId="list-1" isDropDisabled={isDropDisabled}>
						{(droppableProvided, snapshot) => {
							list1Snapshot = snapshot;
							return (
								<div
									ref={droppableProvided.innerRef}
									{...droppableProvided.droppableProps}
									data-testid="list-1"
								>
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
							);
						}}
					</Droppable>
					<div data-testid="outside">Outside</div>
				</DragDropContext>
			);
		}

		const { getByTestId } = render(<App />);

		const item1 = getByTestId('item-1');
		const outside = getByTestId('outside');

		const originalElementsFromPoint = document.elementsFromPoint;
		document.elementsFromPoint = () => [item1];

		try {
			fireEvent.dragStart(item1);
			act(() => {
				// @ts-expect-error - raf-stub
				requestAnimationFrame.step();
			});

			expect(list1Snapshot?.draggingFromThisWith).toBe('item-1');

			// Disable dropping on list-1 mid-drag so destination becomes null
			act(() => {
				disableList1?.();
			});

			expect(list1Snapshot?.draggingFromThisWith).toBe('item-1');

			// Leaving list-1 now triggers onDragLeave while destination is already null
			fireEvent.dragEnter(outside);

			// draggingFromThisWith must still be 'item-1' until the drag ends
			expect(list1Snapshot?.isDraggingOver).toBe(false);
			expect(list1Snapshot?.draggingOverWith).toBeNull();
			expect(list1Snapshot?.draggingFromThisWith).toBe('item-1');

			// Once the drag ends, draggingFromThisWith clears
			fireEvent.dragEnd(item1);
			expect(list1Snapshot?.draggingFromThisWith).toBeNull();
		} finally {
			document.elementsFromPoint = originalElementsFromPoint;
		}
	});
});
