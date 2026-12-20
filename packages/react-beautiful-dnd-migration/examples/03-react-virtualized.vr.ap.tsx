/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import React, { useCallback, useState } from 'react';

// eslint-disable-next-line @atlaskit/ui-styling-standard/use-compiled -- Ignored via go/DSP-18766
import { css, jsx } from '@emotion/react';
// eslint-disable-next-line @atlaskit/platform/no-unsafe-react-apis -- React 19 migration compatibility
import type { DropResult } from 'react-beautiful-dnd';

import Button from '@atlaskit/button/default/button';

import { clearColumn, getInitialData, moveCard, reorderCard, reorderColumn } from './data/tasks';
import { ExampleWrapper, useDependency } from './pieces/example-wrapper';
import { Column } from './pieces/react-virtualized/column';

const boardStyles = css({
	display: 'flex',
	justifyContent: 'center',
	flexDirection: 'row',
	height: 480,
});

function BoardExample() {
	const { DragDropContext, Droppable } = useDependency();

	const [data, setData] = useState(() => getInitialData());

	const onDragEnd = useCallback((result: DropResult) => {
		const { source, destination, type } = result;

		// didn't drop on anything
		if (!destination) {
			return;
		}

		if (type === 'column') {
			setData((data) => reorderColumn(data, result));
			return;
		}

		if (type === 'card') {
			if (source.droppableId === destination.droppableId) {
				// same column
				setData((data) => reorderCard(data, result));
				return;
			}

			// moving to a new column
			setData((data) => moveCard(data, result));
		}
	}, []);

	const handleClearColumnC = useCallback(() => {
		setData((data) => clearColumn(data, 'C'));
	}, []);

	return (
		<DragDropContext onDragEnd={onDragEnd}>
			<Droppable droppableId="board" type="column" direction="horizontal">
				{(provided) => {
					return (
						<div
							ref={provided.innerRef}
							{...provided.droppableProps}
							data-testid="board"
							css={boardStyles}
						>
							{data.orderedColumnIds.map((columnId, index) => {
								return (
									<Column
										index={index}
										droppableId={columnId}
										/* @ts-expect-error - TS2322 - Type 'ColumnType | undefined' is not assignable to type 'ColumnType'. */
										column={data.columnMap[columnId]}
										key={columnId}
									/>
								);
							})}
							{provided.placeholder}
							<Button onClick={handleClearColumnC}>Clear column C</Button>
						</div>
					);
				}}
			</Droppable>
		</DragDropContext>
	);
}

export default function StandardColors(): React.JSX.Element {
	return (
		<ExampleWrapper colors="standard">
			<BoardExample />
		</ExampleWrapper>
	);
}

export function DedicatedColors(): React.JSX.Element {
	return (
		<ExampleWrapper colors="dedicated">
			<BoardExample />
		</ExampleWrapper>
	);
}
