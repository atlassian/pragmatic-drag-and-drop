import { expect, test } from '@af/integration-testing';

import { customAttributes } from '../../src/utils/attributes';

test('moves and removes rows in the react-virtualized example', async ({ page }) => {
	const pageErrors: Error[] = [];
	page.on('pageerror', (error) => pageErrors.push(error));

	await page.visitExample<typeof import('../../examples/03-react-virtualized.vr.ap.tsx')>(
		'pragmatic-drag-and-drop',
		'react-beautiful-dnd-migration',
		// This is the example route, even though its slug matches the dependency name.
		`react-virtualized`,
	);
	await expect(page.getByRole('radio', { name: 'Migration layer' })).toBeChecked();

	const firstCard = page.getByTestId('item-A0');
	await expect(firstCard).toHaveAttribute(customAttributes.draggable.index, '0');
	await firstCard.focus();
	await page.keyboard.press('Space');
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('Space');
	await expect(firstCard).toHaveAttribute(customAttributes.draggable.index, '1');

	const columnCard = page.getByTestId('item-C0');
	await expect(columnCard).toBeVisible();
	await page.getByRole('button', { name: 'Clear column C' }).click();
	await expect(columnCard).toHaveCount(0);
	await expect(page.getByTestId('column-C--header')).toBeVisible();
	expect(pageErrors).toEqual([]);
});
