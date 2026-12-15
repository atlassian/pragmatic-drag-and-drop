import { wb, type WorkbenchExample } from '@atlassian/workbench';

import ReactWindowExample from '../02-react-window.vr.ap';
import ReactVirtualizedExample from '../03-react-virtualized.vr.ap';

export const ReactWindow: WorkbenchExample<typeof ReactWindowExample> = wb(ReactWindowExample);
export const ReactVirtualized: WorkbenchExample<typeof ReactVirtualizedExample> =
	wb(ReactVirtualizedExample);
