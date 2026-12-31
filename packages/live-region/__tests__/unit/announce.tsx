import { screen } from '@testing-library/dom';

import { skipAutoA11yFile } from '@atlassian/a11y-jest-testing/skip-file-decorator';

import * as liveRegion from '../../src';
import { announceDelay } from '../../src/constants';

jest.useFakeTimers();

// This file exposes one or more accessibility violations. Testing is currently skipped but violations need to
// be fixed in a timely manner or result in escalation. Once all violations have been fixed, you can remove
// the next line and associated import. For more information, see go/afm-a11y-tooling:jest
skipAutoA11yFile();

describe('announce', () => {
	beforeEach(() => {
		liveRegion.cleanup();
	});

	it('should create a live region', () => {
		liveRegion.announce('a message');
		expect(screen.getByRole('status')).toBeInTheDocument();
	});

	it('should place the message inside of the live region after the announceDelay', () => {
		const msg = 'a message';
		liveRegion.announce(msg);
		const node = screen.getByRole('status');
		expect(node).not.toHaveTextContent(msg);
		jest.advanceTimersByTime(announceDelay);
		expect(node).toHaveTextContent(msg);
	});

	it('should reuse an existing live region', () => {
		liveRegion.announce('');
		const node = screen.getByRole('status');

		const msg1 = 'message #1';
		liveRegion.announce(msg1);
		jest.runOnlyPendingTimers();
		expect(node).toHaveTextContent(msg1);

		const msg2 = 'message #2';
		liveRegion.announce(msg2);
		jest.runOnlyPendingTimers();
		expect(node).toHaveTextContent(msg2);
	});

	it('should not create more than one node at a time', () => {
		liveRegion.announce('one message');
		liveRegion.announce('two message');
		liveRegion.announce('red message');
		liveRegion.announce('blue message');

		expect(screen.getAllByRole('status')).toHaveLength(1);
	});

	// We might want to change this in the future, but this is capturing existing behavior
	it('should use the latest message', () => {
		liveRegion.announce('first');
		liveRegion.announce('second');

		jest.advanceTimersByTime(announceDelay);
		expect(screen.getByRole('status')).toHaveTextContent('second');
	});

	// We might want to change this in the future, but this is capturing existing behavior
	it('should clear pending messages, but still wait the full announceDelay', () => {
		liveRegion.announce('first');

		setTimeout(() => {
			liveRegion.announce('second');
		}, announceDelay / 2);

		const node = screen.getByRole('status');

		jest.advanceTimersByTime(announceDelay);
		// The queued first message was cleared by the second before it was shown
		expect(node).not.toHaveTextContent('first');
		// There has not been a full `announceDelay` since the second message was queued
		expect(node).not.toHaveTextContent('second');

		// Advancing by the delay we used to queue the second message
		jest.advanceTimersByTime(announceDelay / 2);
		// Now there has been a complete `announceDelay` since the second message was queued
		expect(node).toHaveTextContent('second');
	});

	it('should clear existing text before re-announcing an identical consecutive message', () => {
		const msg = 'Cannot move item further up';
		liveRegion.announce(msg);
		jest.advanceTimersByTime(announceDelay);
		const node = screen.getByRole('status');
		expect(node).toHaveTextContent(msg);

		// Calling announce with the exact same message must clear the node first
		// so assistive technologies observe a fresh DOM mutation
		liveRegion.announce(msg);
		expect(node.textContent).toBe('');

		jest.advanceTimersByTime(announceDelay);
		expect(node).toHaveTextContent(msg);
	});

	it('should recreate the live region if the existing node was detached externally', () => {
		liveRegion.announce('initial');
		jest.advanceTimersByTime(announceDelay);
		const originalNode = screen.getByRole('status');

		// Simulate external DOM removal (e.g. body reset / micro-frontend swap)
		originalNode.remove();
		expect(originalNode.isConnected).toBe(false);

		liveRegion.announce('after detach');
		jest.advanceTimersByTime(announceDelay);

		const recreatedNode = screen.getByRole('status');
		expect(recreatedNode).toBeInTheDocument();
		expect(recreatedNode).toHaveTextContent('after detach');
	});
});
