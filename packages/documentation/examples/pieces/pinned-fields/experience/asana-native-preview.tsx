import React, { useRef } from 'react';
import ReactDOM from 'react-dom';

import DragHandleVerticalIcon from '@atlaskit/icon/core/drag-handle-vertical';
import { setCustomNativeDragPreview } from '@atlaskit/pragmatic-drag-and-drop/utils/set-custom-native-drag-preview';

import { useSortableField } from '../../hooks/use-sortable-field';
import { DropIndicator } from '../primitives/asana/drop-indicator';
import { Field, FieldPreview } from '../primitives/asana/field';
import AsanaFieldsTemplate, { type DraggableFieldProps } from '../templates/asana';

const type = 'asana--native-preview';

function DraggableField({ index, item }: DraggableFieldProps) {
	const ref = useRef<HTMLDivElement>(null);

	const { isHovering, closestEdge } = useSortableField({
		id: item.id,
		index,
		type,
		ref,
		shouldHideDropIndicatorForNoopTargets: false,
		isSticky: false,
		shouldHideNativeDragPreview: false,
		onGenerateDragPreview({ nativeSetDragImage }) {
			setCustomNativeDragPreview({
				nativeSetDragImage,
				render({ container }) {
					// eslint-disable-next-line @atlaskit/platform/no-unsafe-react-apis -- React 19 migration compatibility
					ReactDOM.render(<FieldPreview>{item.label}</FieldPreview>, container);
					// eslint-disable-next-line @atlaskit/platform/no-unsafe-react-apis -- React 19 migration compatibility
					return () => ReactDOM.unmountComponentAtNode(container);
				},
			});
		},
	});

	return (
		<Field
			ref={ref}
			icon={
				isHovering ? (
					<DragHandleVerticalIcon color="currentColor" spacing="spacious" label="" size="small" />
				) : (
					item.icon
				)
			}
		>
			{item.label}
			{closestEdge && <DropIndicator edge={closestEdge} />}
		</Field>
	);
}

export default function AsanaFieldsWithNativePreview(): React.JSX.Element {
	return <AsanaFieldsTemplate instanceId={type} DraggableField={DraggableField} />;
}
