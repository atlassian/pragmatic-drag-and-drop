/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React, { memo } from 'react';

// eslint-disable-next-line @atlaskit/ui-styling-standard/use-compiled -- Ignored via go/DSP-18766
import { css, jsx } from '@emotion/react';
// eslint-disable-next-line @atlaskit/platform/no-unsafe-react-apis -- React 19 migration compatibility
import { List, type ListRowProps } from 'react-virtualized';
import invariant from 'tiny-invariant';

import { easeInOut } from '@atlaskit/motion/curves';
import { durations } from '@atlaskit/motion/utils/durations';
import { token } from '@atlaskit/tokens';

import type { ColumnType } from '../../data/tasks';
import { Card, CardInner } from '../card';
import { useDependency, useExampleColors } from '../example-wrapper';

type ReactVirtualizedListProps = React.ComponentProps<typeof List> & {
	elementRef?: React.Ref<HTMLElement>;
};

// react-virtualized forwards this prop from List to Grid at runtime, but its types do not expose it.
const ReactVirtualizedList = List as unknown as React.ComponentType<ReactVirtualizedListProps>;

const columnStyles = css({
	display: 'flex',
	width: 250,
	flexDirection: 'column',
	background: token('elevation.surface.sunken'),
	borderRadius: 'calc(var(--grid) * 2)',
	position: 'relative',
	overflow: 'hidden',
	marginRight: 'var(--column-gap)',
	height: '100%',
});

const columnHeaderStyles = css({
	display: 'flex',
	padding: 'calc(var(--grid) * 2) calc(var(--grid) * 2) calc(var(--grid) * 1)',
	justifyContent: 'space-between',
	flexDirection: 'row',
	color: token('color.text.subtlest'),
	userSelect: 'none',
});

const columnHeaderIdStyles = css({
	color: token('color.text.disabled'),
	fontSize: '10px',
});

type ColumnProps = {
	column: ColumnType;
	droppableId: string;
	index: number;
};

const GUTTER_SIZE = 8;

export const Column: React.MemoExoticComponent<
	({ column, droppableId, index }: ColumnProps) => React.JSX.Element
> = memo(({ column, droppableId, index }: ColumnProps): React.JSX.Element => {
	const { Draggable, Droppable } = useDependency();
	const colors = useExampleColors();

	const columnId = column.columnId;

	return (
		<Draggable draggableId={`draggable-${column.columnId}`} index={index}>
			{(provided) => {
				return (
					<div css={columnStyles} ref={provided.innerRef} {...provided.draggableProps}>
						<div
							css={columnHeaderStyles}
							data-testid={`column-${columnId}--header`}
							{...provided.dragHandleProps}
						>
							<h6>{column.title}</h6>
							<span css={columnHeaderIdStyles}>ID: {column.columnId}</span>
						</div>
						<Droppable
							droppableId={droppableId}
							type="card"
							mode="virtual"
							renderClone={(provided, snapshot, rubric) => {
								const index = rubric.source.index;
								const item = column.items[index];

								/* @ts-expect-error - TS2322 - Type 'Item | undefined' is not assignable to type 'Item'. */
								return <CardInner provided={provided} snapshot={snapshot} item={item} />;
							}}
						>
							{(provided, snapshot) => {
								const itemCount = column.items.length;

								const style: React.CSSProperties = {
									transition: `background ${durations.medium}ms ${easeInOut}`,
								};

								if (snapshot.isDraggingOver) {
									style.background = token('color.background.selected.hovered');
								}

								if (colors === 'dedicated' && snapshot.isDraggingOver) {
									style.background = token('color.background.droptarget');
								}

								return (
									<ReactVirtualizedList
										height={440}
										rowCount={itemCount}
										rowHeight={({ index }) => (index === itemCount - 1 ? 72 : 64)}
										elementRef={provided.innerRef}
										width={250}
										style={style}
										rowRenderer={({ index, style }: ListRowProps) => {
											const item = column.items[index];

											if (!item) {
												return null;
											}

											invariant(typeof style.left === 'number');
											invariant(typeof style.top === 'number');
											invariant(typeof style.height === 'number');

											return (
												<div
													key={item.itemId}
													style={{
														// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
														...style,
														left: style.left + GUTTER_SIZE,
														width: `calc(100% - ${2 * GUTTER_SIZE}px)`,
														top: style.top + GUTTER_SIZE,
														height: style.height - GUTTER_SIZE,
													}}
												>
													<Card
														key={item.itemId}
														index={index}
														draggableId={item.itemId}
														item={item}
													/>
												</div>
											);
										}}
									/>
								);
							}}
						</Droppable>
					</div>
				);
			}}
		</Draggable>
	);
});
