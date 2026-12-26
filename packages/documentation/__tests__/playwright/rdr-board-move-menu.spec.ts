import { expect, type Page, test } from '@af/integration-testing';

function cardInColumn(page: Page, column: 'todo' | 'done') {
	return page.getByTestId(`column-${column}--header`).locator('..').getByTestId('item-NUC-339');
}

async function visitGuidelines(page: Page) {
	await page.addInitScript(() => {
		window.name = 'RDR Guidelines test frame';
	});
	await page.visitExample<typeof import('../../examples/documentation.wb.ap.tsx')>(
		'pragmatic-drag-and-drop',
		'documentation',
		'guidelines',
	);
}

test.describe('RDR board card Move menu', () => {
	test('returns focus to the Move button when the keyboard dismisses its menu', async ({
		page,
	}) => {
		await visitGuidelines(page);
		const card = cardInColumn(page, 'todo');
		const move = card.getByRole('button', { name: 'Move', exact: true });

		await move.press('Enter');
		await expect(card.getByRole('menuitem', { name: 'Done' })).toBeVisible();
		await expect(move).toHaveAttribute('aria-expanded', 'true');

		await page.keyboard.press('Escape');
		await expect(card.getByRole('menu')).toBeHidden();
		await expect(move).toHaveAttribute('aria-expanded', 'false');
		await expect(move).toBeFocused();
	});

	test('focuses the moved card’s new Move button after changing columns', async ({ page }) => {
		await visitGuidelines(page);
		const original = cardInColumn(page, 'todo');
		const destination = cardInColumn(page, 'done');

		await original.getByRole('button', { name: 'Move', exact: true }).click();
		await original.getByRole('menuitem', { name: 'Done' }).click();

		await expect(original).toHaveCount(0);
		await expect(destination).toBeVisible();
		await expect(destination.getByRole('button', { name: 'Move', exact: true })).toBeFocused();
	});

	test('renders a native Move trigger in the separate drag preview', async ({ page }) => {
		await page.addInitScript(() => {
			const originalSetDragImage = DataTransfer.prototype.setDragImage;
			DataTransfer.prototype.setDragImage = function (image, x, y) {
				const previewCard = image.querySelector('[data-testid="item-NUC-339"]');
				const previewTrigger = previewCard?.querySelector('button[aria-haspopup]');
				if (previewTrigger instanceof HTMLButtonElement) {
					const label =
						previewTrigger.getAttribute('aria-label') ??
						previewTrigger.querySelector('[role="img"]')?.getAttribute('aria-label') ??
						previewTrigger.textContent;
					document.documentElement.dataset.rdrPreviewMove = label?.trim();
				}
				originalSetDragImage.call(this, image, x, y);
			};
		});
		await visitGuidelines(page);
		const card = cardInColumn(page, 'todo');

		await card
			.getByText('Billing system integration — frontend', { exact: true })
			.dragTo(page.getByTestId('column-done--header'));

		await expect(page.locator('html')).toHaveAttribute('data-rdr-preview-move', 'Move');
	});
});
