describe('drag-event-polyfill MIME normalization and existing globals', () => {
	it('should normalize MIME types with ASCII toLowerCase() rather than locale-sensitive toLocaleLowerCase()', () => {
		const spy = jest
			.spyOn(String.prototype, 'toLocaleLowerCase')
			.mockImplementation(function (this: string) {
				// Simulate Turkish locale where 'I' lowercases to dotless 'ı'
				return this.replace(/I/g, 'ı').toLowerCase();
			});

		try {
			const dataTransfer = new DataTransfer();
			dataTransfer.setData('TEXT/PLAIN', 'hello');
			expect(dataTransfer.types).toEqual(['text/plain']);
			expect(dataTransfer.getData('TEXT/PLAIN')).toBe('hello');
			expect(spy).not.toHaveBeenCalled();
		} finally {
			spy.mockRestore();
		}
	});

	it('should not throw when window.DataTransfer or window.DataTransferItemList is already defined', () => {
		const originalDragEvent = window.DragEvent;
		const originalDataTransfer = window.DataTransfer;
		const originalDataTransferItemList = window.DataTransferItemList;

		try {
			// Simulate environment where DataTransfer & DataTransferItemList exist, but DragEvent does not
			// @ts-expect-error - deleting global for test
			delete window.DragEvent;

			expect(() => {
				jest.isolateModules(() => {
					require('../../src/drag-event-polyfill');
				});
			}).not.toThrow();

			expect(typeof window.DragEvent).toBe('function');
			expect(window.DataTransfer).toBe(originalDataTransfer);
			expect(window.DataTransferItemList).toBe(originalDataTransferItemList);
		} finally {
			window.DragEvent = originalDragEvent;
			window.DataTransfer = originalDataTransfer;
			window.DataTransferItemList = originalDataTransferItemList;
		}
	});
});
