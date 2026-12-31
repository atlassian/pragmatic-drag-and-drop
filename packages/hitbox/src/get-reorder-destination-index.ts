import type { Edge } from './types';

export function getReorderDestinationIndex({
	startIndex,
	closestEdgeOfTarget,
	indexOfTarget,
	axis,
}: {
	startIndex: number;
	closestEdgeOfTarget: Edge | null;
	indexOfTarget: number;
	axis: 'vertical' | 'horizontal';
}): number {
	// invalid index's
	if (startIndex < 0 || indexOfTarget < 0) {
		return startIndex;
	}

	// if we are targeting the same index we don't need to do anything
	if (startIndex === indexOfTarget) {
		return startIndex;
	}

	if (closestEdgeOfTarget == null) {
		return indexOfTarget;
	}

	const isValidEdgeForAxis: boolean =
		axis === 'vertical'
			? closestEdgeOfTarget === 'top' || closestEdgeOfTarget === 'bottom'
			: closestEdgeOfTarget === 'left' || closestEdgeOfTarget === 'right';

	if (!isValidEdgeForAxis) {
		return indexOfTarget;
	}

	const isGoingAfter: boolean =
		(axis === 'vertical' && closestEdgeOfTarget === 'bottom') ||
		(axis === 'horizontal' && closestEdgeOfTarget === 'right');

	const isMovingForward: boolean = startIndex < indexOfTarget;
	// moving forward
	if (isMovingForward) {
		return isGoingAfter ? indexOfTarget : indexOfTarget - 1;
	}
	// moving backwards
	return isGoingAfter ? indexOfTarget + 1 : indexOfTarget;
}
