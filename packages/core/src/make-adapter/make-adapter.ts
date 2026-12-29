import type {
	AdapterAPI,
	AllDragTypes,
	CleanupFn,
	DropTargetAllowedDropEffect,
	DropTargetArgs,
	EventPayloadMap,
	MonitorArgs,
} from '../internal-types';
import { lifecycle } from '../ledger/lifecycle-manager';
import { register } from '../ledger/usage-ledger';
import { makeDropTarget } from './make-drop-target';
import { makeMonitor } from './make-monitor';

export function makeAdapter<DragType extends AllDragTypes>({
	typeKey,
	mount,
	dispatchEventToSource,
	onPostDispatch,
	defaultDropEffect,
}: {
	typeKey: DragType['type'];
	mount: (api: AdapterAPI<DragType>) => CleanupFn;
	defaultDropEffect: DropTargetAllowedDropEffect;
	dispatchEventToSource?: <EventName extends keyof EventPayloadMap<DragType>>(args: {
		eventName: EventName;
		payload: EventPayloadMap<DragType>[EventName];
	}) => void;
	onPostDispatch?: <EventName extends keyof EventPayloadMap<DragType>>(args: {
		eventName: EventName;
		payload: EventPayloadMap<DragType>[EventName];
	}) => void;
}): {
	registerUsage: () => CleanupFn;
	dropTarget: (args: DropTargetArgs<DragType>) => CleanupFn;
	monitor: (args: MonitorArgs<DragType>) => CleanupFn;
} {
	const monitorAPI = makeMonitor<DragType>();
	const dropTargetAPI = makeDropTarget({
		typeKey,
		defaultDropEffect,
	});

	function dispatchEvent<EventName extends keyof EventPayloadMap<DragType>>(args: {
		eventName: EventName;
		payload: EventPayloadMap<DragType>[EventName];
	}) {
		try {
			// 1. forward the event to source
			dispatchEventToSource?.(args);

			// 2. forward the event to relevant dropTargets
			dropTargetAPI.dispatchEvent(args);

			// 3. forward event to monitors
			monitorAPI.dispatchEvent(args);
		} finally {
			if (args.eventName === 'onDrop') {
				monitorAPI.clear();
			}
			// 4. post consumer dispatch (used for honey pot fix)
			onPostDispatch?.(args);
		}
	}

	function start({ event, dragType }: { event: DragEvent; dragType: DragType }) {
		lifecycle.start({
			event,
			dragType,
			getDropTargetsOver: dropTargetAPI.getIsOver,
			dispatchEvent,
		});
	}

	function registerUsage(): CleanupFn {
		function mountAdapter(): CleanupFn {
			const api: AdapterAPI<DragType> = {
				canStart: lifecycle.canStart,
				start,
			};
			return mount(api);
		}

		return register({ typeKey, mount: mountAdapter });
	}

	return {
		registerUsage,
		dropTarget: dropTargetAPI.dropTargetForConsumers,
		monitor: monitorAPI.monitorForConsumers,
	};
}
