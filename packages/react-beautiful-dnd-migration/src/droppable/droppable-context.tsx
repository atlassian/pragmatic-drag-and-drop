import { createContext, useContext, type Provider } from 'react';

// eslint-disable-next-line @atlaskit/platform/no-unsafe-react-apis -- React 19 migration compatibility
import type { Direction, DroppableMode } from 'react-beautiful-dnd';

import { rbdInvariant } from '../drag-drop-context/rbd-invariant';

export type DroppableContextProps = {
	direction: Direction;
	droppableId: string;
	shouldRenderCloneWhileDragging: boolean;
	isDropDisabled: boolean;
	type: string;
	mode: DroppableMode;
};

const DroppableContext = createContext<DroppableContextProps | null>(null);

export const DroppableContextProvider: Provider<DroppableContextProps | null> =
	DroppableContext.Provider;

/**
 * Intended for use by `<Draggable>` instances.
 */
// eslint-disable-next-line @atlaskit/volt-strict-mode/no-multiple-exports
export function useDroppableContext(): DroppableContextProps {
	const value = useContext(DroppableContext);
	rbdInvariant(value, 'Missing <Droppable /> parent');

	return value;
}

/**
 * Returns the `droppableId` of the parent droppable, if there is one.
 *
 * Intended for use only by `<Droppable>` instances.
 */
// eslint-disable-next-line @atlaskit/volt-strict-mode/no-multiple-exports
export function useParentDroppableId(): string | null {
	const parentDroppable = useContext(DroppableContext);
	if (!parentDroppable) {
		return null;
	}

	return parentDroppable.droppableId;
}
