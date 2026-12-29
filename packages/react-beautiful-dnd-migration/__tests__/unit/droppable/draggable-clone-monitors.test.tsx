import React from 'react';

import { act, fireEvent, render } from '@testing-library/react';

const monitorCalls: unknown[] = [];

jest.mock('@atlaskit/pragmatic-drag-and-drop/adapter/element-adapter', () => {
	const actual = jest.requireActual('@atlaskit/pragmatic-drag-and-drop/adapter/element-adapter');
	return {
		...actual,
		monitorForElements: (...args: unknown[]) => {
			monitorCalls.push(args);
			return actual.monitorForElements(...args);
		},
	};
});

import { DragDropContext, Draggable, Droppable } from '../../../src';

describe('DraggableClone monitor stability', () => {
	beforeEach(() => {
		monitorCalls.length = 0;
	});

	it('should not re-register monitorForElements on every drag frame', () => {
		const onDragEnd = jest.fn();

		const { getByTestId } = render(
			<DragDropContext onDragEnd={onDragEnd}>
				<Droppable
					droppableId="list-1"
					renderClone={(provided, _snapshot, rubric) => (
						<div
							ref={provided.innerRef}
							{...provided.draggableProps}
							{...provided.dragHandleProps}
							data-testid="clone"
						>
							Clone {rubric.draggableId}
						</div>
					)}
				>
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

		const item1 = getByTestId('item-1');
		const originalElementsFromPoint = document.elementsFromPoint;
		document.elementsFromPoint = () => [item1];

		try {
			const callsAfterMount = monitorCalls.length;

			fireEvent.dragStart(item1);
			act(() => {
				// @ts-expect-error - raf-stub
				requestAnimationFrame.step();
			});

			// Fire several drag frames updating pointer location
			fireEvent.dragOver(item1, { clientX: 10, clientY: 20 });
			act(() => {
				// @ts-expect-error - raf-stub
				requestAnimationFrame.step();
			});
			fireEvent.dragOver(item1, { clientX: 15, clientY: 30 });
			act(() => {
				// @ts-expect-error - raf-stub
				requestAnimationFrame.step();
			});
			fireEvent.dragOver(item1, { clientX: 20, clientY: 40 });
			act(() => {
				// @ts-expect-error - raf-stub
				requestAnimationFrame.step();
			});

			// DraggableClone should NOT have re-registered monitorForElements during the drag frames
			expect(monitorCalls.length).toBe(callsAfterMount);

			fireEvent.dragEnd(item1);
		} finally {
			document.elementsFromPoint = originalElementsFromPoint;
		}
	});
});
