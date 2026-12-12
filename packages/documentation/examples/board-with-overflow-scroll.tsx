import React, { useEffect, useState } from 'react';

import invariant from 'tiny-invariant';

import { extractClosestEdge } from '@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge/extract-closest-edge';
import type { Edge } from '@atlaskit/pragmatic-drag-and-drop-hitbox/types';
import { reorderWithEdge } from '@atlaskit/pragmatic-drag-and-drop-hitbox/util/reorder-with-edge';
import { monitorForElements } from '@atlaskit/pragmatic-drag-and-drop/adapter/element-adapter';
import { monitorForExternal } from '@atlaskit/pragmatic-drag-and-drop/adapter/monitor-for-external';
import { combine } from '@atlaskit/pragmatic-drag-and-drop/utils/combine';

import { type ColumnMap, type ColumnType, getData, type Person } from './data/people';
import Board from './pieces/board-with-overflow-scroll/board';
import { Column } from './pieces/board-with-overflow-scroll/column';

export default function BoardExample(): React.JSX.Element {
	const [data, setData] = useState<{
		columnMap: ColumnMap;
		orderedColumnIds: string[];
	}>(() => getData({ columnCount: 7, itemsPerColumn: 100 }));

	useEffect(() => {
		return combine(
			monitorForExternal({
				onDragStart: (args) => console.log('start:file', args.source.items),
				onDrop: (args) => console.log('drop:file', args.source.items),
			}),
			monitorForElements({
				onDrop(args) {
					const { location, source } = args;
					// didn't drop on anything
					if (!location.current.dropTargets.length) {
						return;
					}
					// need to handle drop

					// 1. remove element from original position
					// 2. move to new position

					if (source.data.type === 'column') {
						const startIndex: number = data.orderedColumnIds.findIndex(
							(columnId) => columnId === source.data.columnId,
						);

						const target = location.current.dropTargets[0];
						const indexOfTarget: number = data.orderedColumnIds.findIndex(
							// @ts-expect-error - TS18048: Indexed access may return undefined.
							(id) => id === target.data.columnId,
						);
						// @ts-expect-error - TS18048: Indexed access may return undefined.
						const closestEdgeOfTarget: Edge | null = extractClosestEdge(target.data);

						const updated = reorderWithEdge({
							list: data.orderedColumnIds,
							startIndex,
							indexOfTarget,
							closestEdgeOfTarget,
							axis: 'horizontal',
						});

						console.log('reordering column', {
							startIndex,
							// @ts-expect-error - TS18048: Indexed access may return undefined.
							destinationIndex: updated.findIndex((columnId) => columnId === target.data.columnId),
							closestEdgeOfTarget,
						});

						setData({ ...data, orderedColumnIds: updated });
					}
					// Dragging a card
					if (source.data.type === 'card') {
						const itemId = source.data.itemId;
						invariant(typeof itemId === 'string');
						// TODO: these lines not needed if item has columnId on it
						const [, startColumnRecord] = location.initial.dropTargets;
						// @ts-expect-error - TS18048: Indexed access may return undefined.
						const sourceId = startColumnRecord.data.columnId;
						invariant(typeof sourceId === 'string');
						const sourceColumn = data.columnMap[sourceId];
						// @ts-expect-error - TS18048: Indexed access may return undefined.
						const itemIndex = sourceColumn.items.findIndex((item) => item.userId === itemId);
						// @ts-expect-error - TS2322, TS18048: Indexed access may return undefined.
						const item: Person = sourceColumn.items[itemIndex];

						if (location.current.dropTargets.length === 1) {
							const [destinationColumnRecord] = location.current.dropTargets;
							// @ts-expect-error - TS18048: Indexed access may return undefined.
							const destinationId = destinationColumnRecord.data.columnId;
							invariant(typeof destinationId === 'string');
							const destinationColumn = data.columnMap[destinationId];
							invariant(destinationColumn);

							// reordering in same column
							if (sourceColumn === destinationColumn) {
								const updated = reorderWithEdge({
									list: sourceColumn.items,
									startIndex: itemIndex,
									indexOfTarget: sourceColumn.items.length - 1,
									closestEdgeOfTarget: null,
									axis: 'vertical',
								});
								const updatedMap = {
									...data.columnMap,
									[sourceColumn.columnId]: {
										...sourceColumn,
										items: updated,
									},
								};
								setData({ ...data, columnMap: updatedMap });
								console.log('moving card to end position in same column', {
									startIndex: itemIndex,
									destinationIndex: updated.findIndex((i) => i.userId === itemId),
									edge: null,
								});
								return;
							}

							// moving to a new column
							const updatedMap = {
								...data.columnMap,
								// @ts-expect-error - TS18048: Indexed access may return undefined.
								[sourceColumn.columnId]: {
									...sourceColumn,
									// @ts-expect-error - TS18048: Indexed access may return undefined.
									items: sourceColumn.items.filter((i) => i.userId !== itemId),
								},
								[destinationColumn.columnId]: {
									...destinationColumn,
									items: [...destinationColumn.items, item],
								},
							};

							// @ts-expect-error - TS2322: Indexed access may return undefined.
							setData({ ...data, columnMap: updatedMap });
							console.log('moving card to end position of another column', {
								startIndex: itemIndex,
								// @ts-expect-error - TS2532: Indexed access may return undefined.
								destinationIndex: updatedMap[destinationColumn.columnId].items.findIndex(
									(i) => i.userId === itemId,
								),
								edge: null,
							});
							return;
						}

						// dropping in a column (relative to a card)
						if (location.current.dropTargets.length === 2) {
							const [destinationCardRecord, destinationColumnRecord] = location.current.dropTargets;
							// @ts-expect-error - TS18048: Indexed access may return undefined.
							const destinationColumnId = destinationColumnRecord.data.columnId;
							invariant(typeof destinationColumnId === 'string');
							const destinationColumn = data.columnMap[destinationColumnId];

							// @ts-expect-error - TS18048: Indexed access may return undefined.
							const indexOfTarget = destinationColumn.items.findIndex(
								// @ts-expect-error - TS18048: Indexed access may return undefined.
								(item) => item.userId === destinationCardRecord.data.itemId,
							);
							const closestEdgeOfTarget: Edge | null = extractClosestEdge(
								// @ts-expect-error - TS18048: Indexed access may return undefined.
								destinationCardRecord.data,
							);

							// case 1: ordering in the same column
							if (sourceColumn === destinationColumn) {
								const updated = reorderWithEdge({
									// @ts-expect-error - TS18048: Indexed access may return undefined.
									list: sourceColumn.items,
									startIndex: itemIndex,
									indexOfTarget,
									closestEdgeOfTarget,
									axis: 'vertical',
								});
								// @ts-expect-error - TS2322: Indexed access may return undefined.
								const updatedSourceColumn: ColumnType = {
									...sourceColumn,
									items: updated,
								};
								const updatedMap: ColumnMap = {
									...data.columnMap,
									// @ts-expect-error - TS18048: Indexed access may return undefined.
									[sourceColumn.columnId]: updatedSourceColumn,
								};
								console.log('dropping relative to card in the same column', {
									startIndex: itemIndex,
									destinationIndex: updated.findIndex((i) => i.userId === itemId),
									closestEdgeOfTarget,
								});
								setData({ ...data, columnMap: updatedMap });
								return;
							}

							// case 2: moving into a new column relative to a card

							// @ts-expect-error - TS2322: Indexed access may return undefined.
							const updatedSourceColumn: ColumnType = {
								...sourceColumn,
								// @ts-expect-error - TS18048: Indexed access may return undefined.
								items: sourceColumn.items.filter((i) => i !== item),
							};
							// @ts-expect-error - TS18048: Indexed access may return undefined.
							const updated: Person[] = Array.from(destinationColumn.items);
							const destinationIndex =
								closestEdgeOfTarget === 'bottom' ? indexOfTarget + 1 : indexOfTarget;
							updated.splice(destinationIndex, 0, item);

							// @ts-expect-error - TS2322: Indexed access may return undefined.
							const updatedDestinationColumn: ColumnType = {
								...destinationColumn,
								items: updated,
							};
							const updatedMap: ColumnMap = {
								...data.columnMap,
								// @ts-expect-error - TS18048: Indexed access may return undefined.
								[sourceColumn.columnId]: updatedSourceColumn,
								// @ts-expect-error - TS18048: Indexed access may return undefined.
								[destinationColumn.columnId]: updatedDestinationColumn,
							};
							console.log('dropping on a card in different column', {
								// @ts-expect-error - TS18048: Indexed access may return undefined.
								sourceColumn: sourceColumn.columnId,
								// @ts-expect-error - TS18048: Indexed access may return undefined.
								destinationColumn: destinationColumn.columnId,
								startIndex: itemIndex,
								destinationIndex,
								closestEdgeOfTarget,
							});
							setData({ ...data, columnMap: updatedMap });
						}
					}
				},
			}),
		);
	}, [data]);

	return (
		<Board>
			{data.orderedColumnIds.map((columnId) => {
				// @ts-expect-error - TS2322: Indexed access may return undefined.
				return <Column column={data.columnMap[columnId]} key={columnId} />;
			})}
		</Board>
	);
}
