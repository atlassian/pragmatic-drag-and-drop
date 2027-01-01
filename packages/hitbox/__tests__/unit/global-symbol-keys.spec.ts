import autoScrollPkg from '../../../auto-scroll/package.json';
import hitboxPkg from '../../package.json';
import rbdAutoScrollPkg from '../../../react-beautiful-dnd-autoscroll/package.json';
import rbdMigrationPkg from '../../../react-beautiful-dnd-migration/package.json';
import { uniqueKey as closestEdgeKey } from '../../src/closest-edge';
import { uniqueKey as listItemKey } from '../../src/list-item';
import { uniqueKey as treeItemKey } from '../../src/tree-item';

describe('Duplicate package singleton protection (#246)', () => {
	it('should use global Symbol.for() keys in hitbox so duplicate copies interoperate', () => {
		expect(Symbol.keyFor(closestEdgeKey)).toBe(
			'@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge',
		);
		expect(Symbol.keyFor(listItemKey)).toBe(
			'@atlaskit/pragmatic-drag-and-drop-hitbox/list-item-instruction',
		);
		expect(Symbol.keyFor(treeItemKey)).toBe(
			'@atlaskit/pragmatic-drag-and-drop-hitbox/tree-item-instruction',
		);
	});

	it.each([
		['auto-scroll', autoScrollPkg],
		['hitbox', hitboxPkg],
		['react-beautiful-dnd-autoscroll', rbdAutoScrollPkg],
		['react-beautiful-dnd-migration', rbdMigrationPkg],
	])('should declare @atlaskit/pragmatic-drag-and-drop as a peerDependency in %s', (_name, pkg) => {
		const deps = (pkg as { dependencies?: Record<string, string> }).dependencies ?? {};
		const peerDeps = (pkg as { peerDependencies?: Record<string, string> }).peerDependencies ?? {};

		expect(deps['@atlaskit/pragmatic-drag-and-drop']).toBeUndefined();
		expect(peerDeps['@atlaskit/pragmatic-drag-and-drop']).toBe('^4.0.0');
	});
});
