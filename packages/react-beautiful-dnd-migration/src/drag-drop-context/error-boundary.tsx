import React, { type ReactElement, useCallback, useEffect } from 'react';

import { bind } from 'bind-event-listener';

import { error, warning } from '../dev-warning';
import { cancelPointerDrag } from './cancel-drag';
import { RbdInvariant } from './rbd-invariant';
import type { DragController } from './types';

type ErrorBoundaryProps = {
	children: ReactElement;
	contextId: string;
	dragController: DragController;
};

/**
 * This component holds the actual error boundary logic.
 */
function ErrorBoundaryInner({ children, dragController }: ErrorBoundaryProps) {
	const handleWindowError = useCallback(
		(event: ErrorEvent) => {
			const dragState = dragController.getDragState();

			if (!dragState.isDragging) {
				return;
			}

			if (dragState.mode === 'FLUID') {
				cancelPointerDrag();
			}

			if (dragState.mode === 'SNAP') {
				dragController.stopDrag({ reason: 'CANCEL' });
			}

			if (process.env.NODE_ENV !== 'production') {
				warning(`
          An error was caught by our window 'error' event listener while a drag was occurring.
          The active drag has been aborted.
        `);
			}

			const err: Error = event.error;

			if (err instanceof RbdInvariant) {
				// Marking the event as dealt with.
				// This will prevent any 'uncaught' error warnings in the console
				event.preventDefault();
				if (process.env.NODE_ENV !== 'production') {
					error(err.message);
				}
			}
		},
		[dragController],
	);

	useEffect(() => {
		return bind(window, { type: 'error', listener: handleWindowError as any });
	}, [handleWindowError]);

	return children;
}

/**
 * Cancels drags when errors occur.
 */
// We have to use a class component to create an error boundary
export class ErrorBoundary extends React.Component<ErrorBoundaryProps> {
	componentDidCatch(err: Error): void {
		if (err instanceof RbdInvariant) {
			if (process.env.NODE_ENV !== 'production') {
				error(err.message);
			}
			return;
		}

		// throwing error for other error boundaries
		throw err;
	}

	static getDerivedStateFromError(): null {
		// Intentionally returning null; this method needs to be defined for React error boundaries
		return null;
	}

	render(): React.JSX.Element {
		return (
			<ErrorBoundaryInner
				contextId={this.props.contextId}
				dragController={this.props.dragController}
			>
				{this.props.children}
			</ErrorBoundaryInner>
		);
	}
}
