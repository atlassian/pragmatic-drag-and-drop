/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import React, { useCallback, useReducer } from 'react';

// eslint-disable-next-line @atlaskit/ui-styling-standard/use-compiled -- Ignored via go/DSP-18766
import { css, jsx } from '@emotion/react';

import ButtonGroup from '@atlaskit/button/button-group';
import IconButton from '@atlaskit/button/icon/button';
import ArrowDownIcon from '@atlaskit/icon/core/arrow-down';
import ArrowUpIcon from '@atlaskit/icon/core/arrow-up';
import { announce } from '@atlaskit/pragmatic-drag-and-drop-live-region';
import { token } from '@atlaskit/tokens';
import Tooltip from '@atlaskit/tooltip/Tooltip';

type ItemData = { id: string; label: string };

type Action = { type: 'MOVE_UP' | 'MOVE_DOWN'; id: string };

const defaultItems: ItemData[] = [
	{ id: 'item-a', label: 'Item A' },
	{ id: 'item-b', label: 'Item B' },
	{ id: 'item-c', label: 'Item C' },
];

const listItemStyles = css({
	display: 'flex',
	maxWidth: 240,
	padding: 8,
	alignItems: 'center',
	background: token('elevation.surface.raised'),
	borderRadius: 3,
	boxShadow: token('elevation.shadow.raised'),
});

const ListItem = ({
	children,
	id,
	isFirst,
	isLast,
	dispatch,
}: {
	children: string;
	id: string;
	isFirst: boolean;
	isLast: boolean;
	dispatch: React.Dispatch<Action>;
}) => {
	const moveUp = useCallback(() => {
		dispatch({ type: 'MOVE_UP', id });
	}, [dispatch, id]);

	const moveDown = useCallback(() => {
		dispatch({ type: 'MOVE_DOWN', id });
	}, [dispatch, id]);

	return (
		<li css={listItemStyles}>
			{/* eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766 */}
			<strong style={{ flex: 1, padding: '0 8px' }}>{children}</strong>
			<ButtonGroup>
				<Tooltip content={`Move ${children} up`}>
					{(tooltipProps) => (
						<IconButton
							{...tooltipProps}
							onClick={moveUp}
							icon={ArrowUpIcon}
							aria-disabled={isFirst}
							label=""
						/>
					)}
				</Tooltip>
				<Tooltip content={`Move ${children} down`}>
					{(tooltipProps) => (
						<IconButton
							{...tooltipProps}
							onClick={moveDown}
							icon={ArrowDownIcon}
							aria-disabled={isLast}
							label=""
						/>
					)}
				</Tooltip>
			</ButtonGroup>
		</li>
	);
};

const reducer: React.Reducer<ItemData[], Action> = (state, action) => {
	const index = state.findIndex((item) => item.id === action.id);
	const item = state[index];

	let nextState = [...state];
	switch (action.type) {
		case 'MOVE_UP':
			if (index === 0) {
				return state;
			}
			nextState.splice(index, 1);
			// @ts-expect-error TS2345: noUncheckedIndexedAccess diagnostic.
			nextState.splice(index - 1, 0, item);
			// @ts-expect-error TS18048: noUncheckedIndexedAccess diagnostic.
			announce(`${item.label} moved to position ${index} of ${state.length}`);
			return nextState;

		case 'MOVE_DOWN':
			if (index === state.length - 1) {
				return state;
			}
			nextState.splice(index, 1);
			// @ts-expect-error TS2345: noUncheckedIndexedAccess diagnostic.
			nextState.splice(index + 1, 0, item);
			// @ts-expect-error TS18048: noUncheckedIndexedAccess diagnostic.
			announce(`${item.label} moved to position ${index + 2} of ${state.length}`);
			return nextState;
	}
};

export default function App(): React.JSX.Element {
	const [items, dispatch] = useReducer(reducer, defaultItems);

	return (
		<div>
			{/* eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766 */}
			<ul style={{ display: 'flex', flexDirection: 'column', padding: 0 }}>
				{items.map(({ id, label }, index) => (
					<ListItem
						key={id}
						id={id}
						dispatch={dispatch}
						isFirst={index === 0}
						isLast={index === items.length - 1}
					>
						{label}
					</ListItem>
				))}
			</ul>
		</div>
	);
}
