import React from 'react';

// eslint-disable-next-line @atlaskit/platform/no-unsafe-react-apis -- React 19 migration compatibility
import { DragDropContext, Draggable, Droppable } from 'react-beautiful-dnd';

import { DroppableAreaOverlay } from '../primitives/droppable-area-overlay';
import PinnedFieldsReactBeautifulDndTemplate from '../templates/react-beautiful-dnd';

export default function PinnedFieldReactBeautifulDnd(): React.JSX.Element {
	return (
		<PinnedFieldsReactBeautifulDndTemplate
			idPrefix="react-beautiful-dnd"
			DragDropContext={DragDropContext}
			Draggable={Draggable}
			Droppable={Droppable}
			DroppableAreaOverlay={DroppableAreaOverlay}
		/>
	);
}
