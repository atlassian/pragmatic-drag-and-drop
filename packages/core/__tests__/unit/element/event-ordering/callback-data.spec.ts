import { fireEvent } from '@testing-library/dom';

import {
	draggable,
	dropTargetForElements,
	type ElementEventPayloadMap,
	monitorForElements,
} from '../../../../src/adapter/element-adapter';
import type { DragLocation, Input } from '../../../../src/internal-types';
import { combine } from '../../../../src/public-utils/combine';
import { appendToBody, getBubbleOrderedTree, getDefaultInput, reset, userEvent } from '../../_util';

afterEach(reset);

test('scenario: [A] -> [A] -> [] -> cancel', () => {
	const [draggableEl, A] = getBubbleOrderedTree();
	const monitorOnGenerateDragPreview = jest.fn();
	const monitorOnDragStart = jest.fn();
	const monitorOnDrag = jest.fn();
	const monitorOnDropTargetChange = jest.fn();
	const monitorOnDrop = jest.fn();
	const dropTargetOnGenerateDragPreview = jest.fn();
	const dropTargetOnDragStart = jest.fn();
	const dropTargetOnDrag = jest.fn();
	const dropTargetOnDropTargetChange = jest.fn();
	const dropTargetOnDrop = jest.fn();
	const draggableOnGenerateDragPreview = jest.fn();
	const draggableOnDragStart = jest.fn();
	const draggableOnDrag = jest.fn();
	const draggableOnDropTargetChange = jest.fn();
	const draggableOnDrop = jest.fn();
	const draggableData = { name: 'Alex' };
	const getInitialData = () => draggableData;
	const dropTargetData = { type: 'Person' };
	const getData = () => dropTargetData;

	const firstInput: Input = {
		...getDefaultInput(),
		pageX: 5,
	};
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(A),
		dropTargetForElements({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: A,
			getData,
			onGenerateDragPreview: dropTargetOnGenerateDragPreview,
			onDragStart: dropTargetOnDragStart,
			onDrag: dropTargetOnDrag,
			onDropTargetChange: dropTargetOnDropTargetChange,
			onDrop: dropTargetOnDrop,
		}),
		monitorForElements({
			onGenerateDragPreview: monitorOnGenerateDragPreview,
			onDragStart: monitorOnDragStart,
			onDrag: monitorOnDrag,
			onDropTargetChange: monitorOnDropTargetChange,
			onDrop: monitorOnDrop,
		}),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: draggableEl,
			getInitialData,
			onGenerateDragPreview: draggableOnGenerateDragPreview,
			onDragStart: draggableOnDragStart,
			onDrag: draggableOnDrag,
			onDropTargetChange: draggableOnDropTargetChange,
			onDrop: draggableOnDrop,
		}),
	);

	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragStart(draggableEl, firstInput);

	const initial: DragLocation = {
		input: firstInput,
		dropTargets: [
			{
				// @ts-expect-error - TS2322 - Value may be undefined.
				element: A,
				data: dropTargetData,
				isActiveDueToStickiness: false,
				dropEffect: 'move',
			},
		],
	};

	{
		const expected: ElementEventPayloadMap['onGenerateDragPreview'] = {
			location: {
				initial,
				previous: {
					dropTargets: [],
				},
				current: initial,
			},
			source: {
				data: draggableData,
				dragHandle: null,
				// @ts-expect-error - TS2322 - Value may be undefined.
				element: draggableEl,
			},
			nativeSetDragImage: expect.any(Function),
		};
		expect(draggableOnGenerateDragPreview).toHaveBeenCalledWith(expected);
		expect(dropTargetOnGenerateDragPreview).toHaveBeenCalledWith({
			...expected,
			self: initial.dropTargets[0],
		});
		expect(monitorOnGenerateDragPreview).toHaveBeenCalledWith(expected);
	}

	// @ts-ignore
	requestAnimationFrame.step();

	{
		const expected: ElementEventPayloadMap['onDragStart'] = {
			location: {
				initial,
				previous: {
					dropTargets: [],
				},
				current: initial,
			},
			source: {
				data: draggableData,
				dragHandle: null,
				// @ts-expect-error - TS2322 - Value may be undefined.
				element: draggableEl,
			},
		};
		expect(draggableOnDragStart).toHaveBeenCalledWith(expected);
		expect(dropTargetOnDragStart).toHaveBeenCalledWith({
			...expected,
			self: initial.dropTargets[0],
		});
		expect(monitorOnDragStart).toHaveBeenCalledWith(expected);
	}

	const secondInput: Input = {
		...firstInput,
		pageX: 10,
	};
	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragOver(A, secondInput);
	// not called until the next frame
	expect(draggableOnDrag).not.toHaveBeenCalled();
	expect(dropTargetOnDrag).not.toHaveBeenCalled();
	expect(monitorOnDrag).not.toHaveBeenCalled();
	// @ts-expect-error
	requestAnimationFrame.step();

	{
		const expected: ElementEventPayloadMap['onDrag'] = {
			location: {
				initial,
				previous: {
					dropTargets: initial.dropTargets,
				},
				current: {
					dropTargets: initial.dropTargets,
					input: secondInput,
				},
			},
			source: {
				data: draggableData,
				dragHandle: null,
				// @ts-expect-error - TS2322 - Value may be undefined.
				element: draggableEl,
			},
		};
		expect(draggableOnDrag).toHaveBeenCalledWith(expected);
		expect(dropTargetOnDrag).toHaveBeenCalledWith({
			...expected,
			self: initial.dropTargets[0],
		});
		expect(monitorOnDrag).toHaveBeenCalledWith(expected);
	}

	// Leaving A
	// [A] -> []
	const thirdInput: Input = {
		...secondInput,
		pageX: 15,
	};

	fireEvent.dragEnter(document.body, thirdInput);

	{
		const expected: ElementEventPayloadMap['onDropTargetChange'] = {
			location: {
				initial,
				previous: {
					dropTargets: initial.dropTargets,
				},
				current: {
					dropTargets: [],
					input: thirdInput,
				},
			},
			source: {
				data: draggableData,
				dragHandle: null,
				// @ts-expect-error - TS2322 - Value may be undefined.
				element: draggableEl,
			},
		};
		expect(draggableOnDropTargetChange).toHaveBeenCalledWith(expected);
		expect(dropTargetOnDropTargetChange).toHaveBeenCalledWith({
			...expected,
			self: initial.dropTargets[0],
		});
		expect(monitorOnDropTargetChange).toHaveBeenCalledWith(expected);

		expect(draggableOnDropTargetChange).toHaveBeenCalledTimes(1);
		expect(dropTargetOnDropTargetChange).toHaveBeenCalledTimes(1);
		expect(monitorOnDropTargetChange).toHaveBeenCalledTimes(1);
	}

	// "dragleave" will fire after "dragenter"
	// this won't result in any pragmatic-dnd events being called
	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragLeave(draggableEl);
	expect(draggableOnDropTargetChange).toHaveBeenCalledTimes(1);
	expect(dropTargetOnDropTargetChange).toHaveBeenCalledTimes(1);
	expect(monitorOnDropTargetChange).toHaveBeenCalledTimes(1);

	// Okay, now we cancel the drag
	const fourthInput = {
		...thirdInput,
		pageX: thirdInput.pageX + 1,
	};
	fireEvent.dragLeave(document.body, fourthInput);
	fireEvent.dragEnd(document.body, fourthInput);

	{
		const expected: ElementEventPayloadMap['onDrop'] = {
			location: {
				initial,
				previous: {
					dropTargets: [],
				},
				current: {
					dropTargets: [],
					input: fourthInput,
				},
			},
			source: {
				data: draggableData,
				dragHandle: null,
				// @ts-expect-error - TS2322 - Value may be undefined.
				element: draggableEl,
			},
		};
		expect(draggableOnDrop).toHaveBeenCalledWith(expected);
		expect(monitorOnDrop).toHaveBeenCalledWith(expected);
		// not dropped on
		expect(dropTargetOnDrop).not.toHaveBeenCalled();
	}

	// validation
	expect(draggableOnGenerateDragPreview).toHaveBeenCalledTimes(1);
	expect(draggableOnDragStart).toHaveBeenCalledTimes(1);
	expect(draggableOnDrag).toHaveBeenCalledTimes(1);
	expect(draggableOnDropTargetChange).toHaveBeenCalledTimes(1);
	expect(draggableOnDrop).toHaveBeenCalledTimes(1);
	expect(dropTargetOnGenerateDragPreview).toHaveBeenCalledTimes(1);
	expect(dropTargetOnDragStart).toHaveBeenCalledTimes(1);
	expect(dropTargetOnDrag).toHaveBeenCalledTimes(1);
	expect(dropTargetOnDropTargetChange).toHaveBeenCalledTimes(1);
	// not dropped on
	expect(dropTargetOnDrop).toHaveBeenCalledTimes(0);
	expect(monitorOnGenerateDragPreview).toHaveBeenCalledTimes(1);
	expect(monitorOnDragStart).toHaveBeenCalledTimes(1);
	expect(monitorOnDrag).toHaveBeenCalledTimes(1);
	expect(monitorOnDropTargetChange).toHaveBeenCalledTimes(1);
	expect(monitorOnDrop).toHaveBeenCalledTimes(1);

	cleanup();
});

test('scenario: [A] -> [A] -> cancel', () => {
	const [draggableEl, A] = getBubbleOrderedTree();
	// @ts-expect-error - TS18048 - Value may be undefined.
	draggableEl.setAttribute('data-draggable-el', 'true');
	// @ts-expect-error - TS18048 - Value may be undefined.
	A.setAttribute('data-drop-target', 'true');
	const monitorOnGenerateDragPreview = jest.fn();
	const monitorOnDragStart = jest.fn();
	const monitorOnDrag = jest.fn();
	const monitorOnDropTargetChange = jest.fn();
	const monitorOnDrop = jest.fn();
	const dropTargetOnGenerateDragPreview = jest.fn();
	const dropTargetOnDragStart = jest.fn();
	const dropTargetOnDrag = jest.fn();
	const dropTargetOnDropTargetChange = jest.fn();
	const dropTargetOnDrop = jest.fn();
	const draggableOnGenerateDragPreview = jest.fn();
	const draggableOnDragStart = jest.fn();
	const draggableOnDrag = jest.fn();
	const draggableOnDropTargetChange = jest.fn();
	const draggableOnDrop = jest.fn();
	const draggableData = { name: 'Alex' };
	const getInitialData = () => draggableData;
	const dropTargetData = { type: 'Person' };
	const getData = () => dropTargetData;

	const firstInput: Input = {
		...getDefaultInput(),
		pageX: 5,
	};
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(A),
		dropTargetForElements({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: A,
			getData,
			onGenerateDragPreview: dropTargetOnGenerateDragPreview,
			onDragStart: dropTargetOnDragStart,
			onDrag: dropTargetOnDrag,
			onDropTargetChange: dropTargetOnDropTargetChange,
			onDrop: dropTargetOnDrop,
		}),
		monitorForElements({
			onGenerateDragPreview: monitorOnGenerateDragPreview,
			onDragStart: monitorOnDragStart,
			onDrag: monitorOnDrag,
			onDropTargetChange: monitorOnDropTargetChange,
			onDrop: monitorOnDrop,
		}),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: draggableEl,
			getInitialData,
			onGenerateDragPreview: draggableOnGenerateDragPreview,
			onDragStart: draggableOnDragStart,
			onDrag: draggableOnDrag,
			onDropTargetChange: draggableOnDropTargetChange,
			onDrop: draggableOnDrop,
		}),
	);

	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragStart(draggableEl, firstInput);

	const initial: DragLocation = {
		input: firstInput,
		dropTargets: [
			{
				// @ts-expect-error - TS2322 - Value may be undefined.
				element: A,
				data: dropTargetData,
				isActiveDueToStickiness: false,
				dropEffect: 'move',
			},
		],
	};

	{
		const expected: ElementEventPayloadMap['onGenerateDragPreview'] = {
			location: {
				initial,
				previous: {
					dropTargets: [],
				},
				current: initial,
			},
			source: {
				data: draggableData,
				dragHandle: null,
				// @ts-expect-error - TS2322 - Value may be undefined.
				element: draggableEl,
			},
			nativeSetDragImage: expect.any(Function),
		};
		expect(draggableOnGenerateDragPreview).toHaveBeenCalledWith(expected);
		expect(dropTargetOnGenerateDragPreview).toHaveBeenCalledWith({
			...expected,
			self: initial.dropTargets[0],
		});
		expect(monitorOnGenerateDragPreview).toHaveBeenCalledWith(expected);
	}

	// @ts-ignore
	requestAnimationFrame.step();

	{
		const expected: ElementEventPayloadMap['onDragStart'] = {
			location: {
				initial,
				previous: {
					dropTargets: [],
				},
				current: initial,
			},
			source: {
				data: draggableData,
				dragHandle: null,
				// @ts-expect-error - TS2322 - Value may be undefined.
				element: draggableEl,
			},
		};
		expect(draggableOnDragStart).toHaveBeenCalledWith(expected);
		expect(dropTargetOnDragStart).toHaveBeenCalledWith({
			...expected,
			self: initial.dropTargets[0],
		});
		expect(monitorOnDragStart).toHaveBeenCalledWith(expected);
	}

	// [A] -> [A]
	const secondInput: Input = {
		...firstInput,
		pageX: 10,
	};
	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragOver(A, secondInput);
	// not called until the next frame
	expect(draggableOnDrag).not.toHaveBeenCalled();
	expect(dropTargetOnDrag).not.toHaveBeenCalled();
	expect(monitorOnDrag).not.toHaveBeenCalled();
	// @ts-ignore
	requestAnimationFrame.step();

	{
		const expected: ElementEventPayloadMap['onDrag'] = {
			location: {
				initial,
				previous: {
					dropTargets: initial.dropTargets,
				},
				current: {
					dropTargets: initial.dropTargets,
					input: secondInput,
				},
			},
			source: {
				data: draggableData,
				dragHandle: null,
				// @ts-expect-error - TS2322 - Value may be undefined.
				element: draggableEl,
			},
		};
		expect(draggableOnDrag).toHaveBeenCalledWith(expected);
		expect(dropTargetOnDrag).toHaveBeenCalledWith({
			...expected,
			self: initial.dropTargets[0],
		});
		expect(monitorOnDrag).toHaveBeenCalledWith(expected);
	}

	// Now cancelling the drag. Will cause a "dragleave" and and a "drop"
	const thirdInput: Input = {
		...secondInput,
		pageX: secondInput.pageX + 1,
	};
	userEvent.cancel(document.body, thirdInput);

	// 1. the current drop target [A] will be left
	// [A] -> []
	{
		const expected: ElementEventPayloadMap['onDropTargetChange'] = {
			location: {
				initial,
				// leaving 'A'
				previous: {
					dropTargets: initial.dropTargets,
				},
				current: {
					dropTargets: [],
					// input not updated by the "leave" event
					input: secondInput,
				},
			},
			source: {
				data: draggableData,
				dragHandle: null,
				// @ts-expect-error - TS2322 - Value may be undefined.
				element: draggableEl,
			},
		};
		expect(draggableOnDropTargetChange).toHaveBeenCalledWith(expected);
		expect(monitorOnDropTargetChange).toHaveBeenCalledWith(expected);
		// A is being left
		expect(dropTargetOnDropTargetChange).toHaveBeenCalledWith({
			...expected,
			self: initial.dropTargets[0],
		});
	}

	{
		const expected: ElementEventPayloadMap['onDrop'] = {
			location: {
				initial,
				previous: {
					// This points to the dropTargets in the `onDropTargetChange` event
					// which cleared the drop targets
					dropTargets: [],
				},
				current: {
					dropTargets: [],
					// the "drop" updates the input
					input: thirdInput,
				},
			},
			source: {
				data: draggableData,
				dragHandle: null,
				// @ts-expect-error - TS2322 - Value may be undefined.
				element: draggableEl,
			},
		};
		expect(draggableOnDrop).toHaveBeenCalledWith(expected);
		expect(monitorOnDrop).toHaveBeenCalledWith(expected);
		// not dropped on
		expect(dropTargetOnDrop).not.toHaveBeenCalled();
	}

	// validation
	expect(draggableOnGenerateDragPreview).toHaveBeenCalledTimes(1);
	expect(draggableOnDragStart).toHaveBeenCalledTimes(1);
	expect(draggableOnDrag).toHaveBeenCalledTimes(1);
	expect(draggableOnDropTargetChange).toHaveBeenCalledTimes(1);
	expect(draggableOnDrop).toHaveBeenCalledTimes(1);
	expect(dropTargetOnGenerateDragPreview).toHaveBeenCalledTimes(1);
	expect(dropTargetOnDragStart).toHaveBeenCalledTimes(1);
	expect(dropTargetOnDrag).toHaveBeenCalledTimes(1);
	expect(dropTargetOnDropTargetChange).toHaveBeenCalledTimes(1);
	// not dropped on
	expect(dropTargetOnDrop).toHaveBeenCalledTimes(0);
	expect(monitorOnGenerateDragPreview).toHaveBeenCalledTimes(1);
	expect(monitorOnDragStart).toHaveBeenCalledTimes(1);
	expect(monitorOnDrag).toHaveBeenCalledTimes(1);
	expect(monitorOnDropTargetChange).toHaveBeenCalledTimes(1);
	expect(monitorOnDrop).toHaveBeenCalledTimes(1);

	cleanup();
});

test('scenario: [B, A] -> [A] -> drop', () => {
	const [draggableEl, B, A] = getBubbleOrderedTree();
	// @ts-expect-error - TS18048 - Value may be undefined.
	draggableEl.setAttribute('data-draggable-el', 'true');
	// @ts-expect-error - TS18048 - Value may be undefined.
	A.setAttribute('data-drop-target', 'true');
	const monitorOnGenerateDragPreview = jest.fn();
	const monitorOnDragStart = jest.fn();
	const monitorOnDrag = jest.fn();
	const monitorOnDropTargetChange = jest.fn();
	const monitorOnDrop = jest.fn();
	const AOnGenerateDragPreview = jest.fn();
	const AOnDragStart = jest.fn();
	const AOnDrag = jest.fn();
	const AOnDropTargetChange = jest.fn();
	const AOnDrop = jest.fn();
	const BOnGenerateDragPreview = jest.fn();
	const BOnDragStart = jest.fn();
	const BOnDrag = jest.fn();
	const BOnDropTargetChange = jest.fn();
	const BOnDrop = jest.fn();
	const draggableOnGenerateDragPreview = jest.fn();
	const draggableOnDragStart = jest.fn();
	const draggableOnDrag = jest.fn();
	const draggableOnDropTargetChange = jest.fn();
	const draggableOnDrop = jest.fn();
	const draggableData = { name: 'Alex' };
	const getInitialData = () => draggableData;
	const AData = { type: 'A' };
	const BData = { type: 'B' };

	const firstInput: Input = {
		...getDefaultInput(),
		pageX: 5,
	};
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(A),
		dropTargetForElements({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: A,
			getData: () => AData,
			onGenerateDragPreview: AOnGenerateDragPreview,
			onDragStart: AOnDragStart,
			onDrag: AOnDrag,
			onDropTargetChange: AOnDropTargetChange,
			onDrop: AOnDrop,
		}),
		dropTargetForElements({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: B,
			getData: () => BData,
			onGenerateDragPreview: BOnGenerateDragPreview,
			onDragStart: BOnDragStart,
			onDrag: BOnDrag,
			onDropTargetChange: BOnDropTargetChange,
			onDrop: BOnDrop,
		}),
		monitorForElements({
			onGenerateDragPreview: monitorOnGenerateDragPreview,
			onDragStart: monitorOnDragStart,
			onDrag: monitorOnDrag,
			onDropTargetChange: monitorOnDropTargetChange,
			onDrop: monitorOnDrop,
		}),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: draggableEl,
			getInitialData,
			onGenerateDragPreview: draggableOnGenerateDragPreview,
			onDragStart: draggableOnDragStart,
			onDrag: draggableOnDrag,
			onDropTargetChange: draggableOnDropTargetChange,
			onDrop: draggableOnDrop,
		}),
	);

	// Lifting in [B, A]
	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragStart(draggableEl, firstInput);

	const initial: DragLocation = {
		input: firstInput,
		dropTargets: [
			{
				// @ts-expect-error - TS2322 - Value may be undefined.
				element: B,
				data: BData,
				isActiveDueToStickiness: false,
				dropEffect: 'move',
			},
			{
				// @ts-expect-error - TS2322 - Value may be undefined.
				element: A,
				data: AData,
				isActiveDueToStickiness: false,
				dropEffect: 'move',
			},
		],
	};

	{
		const expected: ElementEventPayloadMap['onGenerateDragPreview'] = {
			location: {
				initial,
				previous: {
					dropTargets: [],
				},
				current: initial,
			},
			source: {
				data: draggableData,
				dragHandle: null,
				// @ts-expect-error - TS2322 - Value may be undefined.
				element: draggableEl,
			},
			nativeSetDragImage: expect.any(Function),
		};
		expect(draggableOnGenerateDragPreview).toHaveBeenCalledWith(expected);
		expect(BOnGenerateDragPreview).toHaveBeenCalledWith({
			...expected,
			self: initial.dropTargets[0],
		});
		expect(AOnGenerateDragPreview).toHaveBeenCalledWith({
			...expected,
			self: initial.dropTargets[1],
		});

		expect(monitorOnGenerateDragPreview).toHaveBeenCalledWith(expected);
	}

	// @ts-ignore
	requestAnimationFrame.step();

	{
		const expected: ElementEventPayloadMap['onDragStart'] = {
			location: {
				initial,
				previous: {
					dropTargets: [],
				},
				current: initial,
			},
			source: {
				data: draggableData,
				dragHandle: null,
				// @ts-expect-error - TS2322 - Value may be undefined.
				element: draggableEl,
			},
		};
		expect(draggableOnDragStart).toHaveBeenCalledWith(expected);
		expect(BOnDragStart).toHaveBeenCalledWith({
			...expected,
			self: initial.dropTargets[0],
		});
		expect(AOnDragStart).toHaveBeenCalledWith({
			...expected,
			self: initial.dropTargets[1],
		});
		expect(monitorOnDragStart).toHaveBeenCalledWith(expected);
	}

	// [B, A] -> [A]
	const secondInput: Input = {
		...firstInput,
		pageX: 10,
	};
	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragEnter(A, secondInput);
	{
		const expected: ElementEventPayloadMap['onDropTargetChange'] = {
			location: {
				initial,
				previous: {
					dropTargets: initial.dropTargets,
				},
				current: {
					// now only over A
					// @ts-expect-error - TS2322 - Value may be undefined.
					dropTargets: [initial.dropTargets[1]],
					input: secondInput,
				},
			},
			source: {
				data: draggableData,
				dragHandle: null,
				// @ts-expect-error - TS2322 - Value may be undefined.
				element: draggableEl,
			},
		};
		expect(draggableOnDropTargetChange).toHaveBeenCalledWith(expected);
		expect(BOnDropTargetChange).toHaveBeenCalledWith({
			...expected,
			self: initial.dropTargets[0],
		});
		expect(AOnDropTargetChange).toHaveBeenCalledWith({
			...expected,
			self: initial.dropTargets[1],
		});
		expect(monitorOnDropTargetChange).toHaveBeenCalledWith(expected);
	}

	// [A] -> drop
	const thirdInput: Input = {
		...firstInput,
		pageX: 11,
	};

	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.drop(A, thirdInput);

	{
		const expected: ElementEventPayloadMap['onDrop'] = {
			location: {
				initial,
				// Previous points to our last `onDropTargetChange`
				previous: {
					// [A]
					// @ts-expect-error - TS2322 - Value may be undefined.
					dropTargets: [initial.dropTargets[1]],
				},
				current: {
					// [A]
					// @ts-expect-error - TS2322 - Value may be undefined.
					dropTargets: [initial.dropTargets[1]],
					// input recaptured in "drop"
					input: thirdInput,
				},
			},
			source: {
				data: draggableData,
				dragHandle: null,
				// @ts-expect-error - TS2322 - Value may be undefined.
				element: draggableEl,
			},
		};
		expect(draggableOnDrop).toHaveBeenCalledWith(expected);
		expect(monitorOnDrop).toHaveBeenCalledWith(expected);
		expect(AOnDrop).toHaveBeenCalledWith({
			...expected,
			self: initial.dropTargets[1],
		});
		expect(BOnDrop).not.toHaveBeenCalledWith();
	}

	// validation
	expect(draggableOnGenerateDragPreview).toHaveBeenCalledTimes(1);
	expect(AOnGenerateDragPreview).toHaveBeenCalledTimes(1);
	expect(monitorOnGenerateDragPreview).toHaveBeenCalledTimes(1);

	expect(draggableOnDragStart).toHaveBeenCalledTimes(1);
	expect(AOnDragStart).toHaveBeenCalledTimes(1);
	expect(monitorOnDragStart).toHaveBeenCalledTimes(1);

	// no drags
	expect(draggableOnDrag).toHaveBeenCalledTimes(0);
	expect(AOnDrag).toHaveBeenCalledTimes(0);
	expect(monitorOnDrag).toHaveBeenCalledTimes(0);

	// [A] => []
	expect(draggableOnDropTargetChange).toHaveBeenCalledTimes(1);
	expect(AOnDropTargetChange).toHaveBeenCalledTimes(1);
	expect(monitorOnDropTargetChange).toHaveBeenCalledTimes(1);

	// we had a drop on [A]
	expect(draggableOnDrop).toHaveBeenCalledTimes(1);
	expect(BOnDrop).not.toHaveBeenCalledTimes(1);
	expect(AOnDrop).toHaveBeenCalledTimes(1);
	expect(monitorOnDrop).toHaveBeenCalledTimes(1);

	cleanup();
});

test('scenario: [A] -> [A] -> drop', () => {
	const [draggableEl, A] = getBubbleOrderedTree();
	// @ts-expect-error - TS18048 - Value may be undefined.
	draggableEl.setAttribute('data-draggable-el', 'true');
	// @ts-expect-error - TS18048 - Value may be undefined.
	A.setAttribute('data-drop-target', 'true');
	const monitorOnGenerateDragPreview = jest.fn();
	const monitorOnDragStart = jest.fn();
	const monitorOnDrag = jest.fn();
	const monitorOnDropTargetChange = jest.fn();
	const monitorOnDrop = jest.fn();
	const dropTargetOnGenerateDragPreview = jest.fn();
	const dropTargetOnDragStart = jest.fn();
	const dropTargetOnDrag = jest.fn();
	const dropTargetOnDropTargetChange = jest.fn();
	const dropTargetOnDrop = jest.fn();
	const draggableOnGenerateDragPreview = jest.fn();
	const draggableOnDragStart = jest.fn();
	const draggableOnDrag = jest.fn();
	const draggableOnDropTargetChange = jest.fn();
	const draggableOnDrop = jest.fn();
	const draggableData = { name: 'Alex' };
	const getInitialData = () => draggableData;
	const dropTargetData = { type: 'Person' };
	const getData = () => dropTargetData;

	const firstInput: Input = {
		...getDefaultInput(),
		pageX: 5,
	};
	const cleanup = combine(
		// @ts-expect-error - TS2345 - Value may be undefined.
		appendToBody(A),
		dropTargetForElements({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: A,
			getData,
			onGenerateDragPreview: dropTargetOnGenerateDragPreview,
			onDragStart: dropTargetOnDragStart,
			onDrag: dropTargetOnDrag,
			onDropTargetChange: dropTargetOnDropTargetChange,
			onDrop: dropTargetOnDrop,
		}),
		monitorForElements({
			onGenerateDragPreview: monitorOnGenerateDragPreview,
			onDragStart: monitorOnDragStart,
			onDrag: monitorOnDrag,
			onDropTargetChange: monitorOnDropTargetChange,
			onDrop: monitorOnDrop,
		}),
		draggable({
			// @ts-expect-error - TS2322 - Value may be undefined.
			element: draggableEl,
			getInitialData,
			onGenerateDragPreview: draggableOnGenerateDragPreview,
			onDragStart: draggableOnDragStart,
			onDrag: draggableOnDrag,
			onDropTargetChange: draggableOnDropTargetChange,
			onDrop: draggableOnDrop,
		}),
	);

	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragStart(draggableEl, firstInput);

	const initial: DragLocation = {
		input: firstInput,
		dropTargets: [
			{
				// @ts-expect-error - TS2322 - Value may be undefined.
				element: A,
				data: dropTargetData,
				isActiveDueToStickiness: false,
				dropEffect: 'move',
			},
		],
	};

	{
		const expected: ElementEventPayloadMap['onGenerateDragPreview'] = {
			location: {
				initial,
				previous: {
					dropTargets: [],
				},
				current: initial,
			},
			source: {
				data: draggableData,
				dragHandle: null,
				// @ts-expect-error - TS2322 - Value may be undefined.
				element: draggableEl,
			},
			nativeSetDragImage: expect.any(Function),
		};
		expect(draggableOnGenerateDragPreview).toHaveBeenCalledWith(expected);
		expect(dropTargetOnGenerateDragPreview).toHaveBeenCalledWith({
			...expected,
			self: initial.dropTargets[0],
		});
		expect(monitorOnGenerateDragPreview).toHaveBeenCalledWith(expected);
	}

	// @ts-ignore
	requestAnimationFrame.step();

	{
		const expected: ElementEventPayloadMap['onDragStart'] = {
			location: {
				initial,
				previous: {
					dropTargets: [],
				},
				current: initial,
			},
			source: {
				data: draggableData,
				dragHandle: null,
				// @ts-expect-error - TS2322 - Value may be undefined.
				element: draggableEl,
			},
		};
		expect(draggableOnDragStart).toHaveBeenCalledWith(expected);
		expect(dropTargetOnDragStart).toHaveBeenCalledWith({
			...expected,
			self: initial.dropTargets[0],
		});
		expect(monitorOnDragStart).toHaveBeenCalledWith(expected);
	}

	// [A] -> [A]
	const secondInput: Input = {
		...firstInput,
		pageX: 10,
	};
	// @ts-expect-error - TS2345 - Value may be undefined.
	fireEvent.dragOver(A, secondInput);
	// not called until the next frame
	expect(draggableOnDrag).not.toHaveBeenCalled();
	expect(dropTargetOnDrag).not.toHaveBeenCalled();
	expect(monitorOnDrag).not.toHaveBeenCalled();
	// @ts-ignore
	requestAnimationFrame.step();

	{
		const expected: ElementEventPayloadMap['onDrag'] = {
			location: {
				initial,
				previous: {
					dropTargets: initial.dropTargets,
				},
				current: {
					dropTargets: initial.dropTargets,
					input: secondInput,
				},
			},
			source: {
				data: draggableData,
				dragHandle: null,
				// @ts-expect-error - TS2322 - Value may be undefined.
				element: draggableEl,
			},
		};
		expect(draggableOnDrag).toHaveBeenCalledWith(expected);
		expect(dropTargetOnDrag).toHaveBeenCalledWith({
			...expected,
			self: initial.dropTargets[0],
		});
		expect(monitorOnDrag).toHaveBeenCalledWith(expected);
	}

	const thirdInput: Input = {
		...secondInput,
		pageX: secondInput.pageX + 1,
	};

	// [A] -> drop
	// @ts-expect-error - TS2345 - Value may be undefined.
	userEvent.drop(A, thirdInput);

	{
		const expected: ElementEventPayloadMap['onDrop'] = {
			location: {
				initial,
				previous: {
					dropTargets: initial.dropTargets,
				},
				current: {
					dropTargets: initial.dropTargets,
					input: thirdInput,
				},
			},
			source: {
				data: draggableData,
				dragHandle: null,
				// @ts-expect-error - TS2322 - Value may be undefined.
				element: draggableEl,
			},
		};
		expect(draggableOnDrop).toHaveBeenCalledWith(expected);
		expect(monitorOnDrop).toHaveBeenCalledWith(expected);
		expect(dropTargetOnDrop).toHaveBeenCalledWith({
			...expected,
			self: initial.dropTargets[0],
		});
	}

	// validation
	expect(draggableOnGenerateDragPreview).toHaveBeenCalledTimes(1);
	expect(draggableOnDragStart).toHaveBeenCalledTimes(1);
	expect(draggableOnDrag).toHaveBeenCalledTimes(1);
	expect(draggableOnDropTargetChange).toHaveBeenCalledTimes(0);
	expect(draggableOnDrop).toHaveBeenCalledTimes(1);
	expect(dropTargetOnGenerateDragPreview).toHaveBeenCalledTimes(1);
	expect(dropTargetOnDragStart).toHaveBeenCalledTimes(1);
	expect(dropTargetOnDrag).toHaveBeenCalledTimes(1);
	expect(dropTargetOnDropTargetChange).toHaveBeenCalledTimes(0);
	expect(dropTargetOnDrop).toHaveBeenCalledTimes(1);
	expect(monitorOnGenerateDragPreview).toHaveBeenCalledTimes(1);
	expect(monitorOnDragStart).toHaveBeenCalledTimes(1);
	expect(monitorOnDrag).toHaveBeenCalledTimes(1);
	expect(monitorOnDropTargetChange).toHaveBeenCalledTimes(0);
	expect(monitorOnDrop).toHaveBeenCalledTimes(1);

	cleanup();
});
