// This file polyfills DOMRect
// DOMRect is currently not polyfilled by jsdom

(() => {
	if (typeof window === 'undefined') {
		return;
	}
	if (window.DOMRect) {
		return;
	}

	class DOMRect {
		x: number;
		y: number;
		width: number;
		height: number;

		constructor(x = 0, y = 0, width = 0, height = 0) {
			this.x = x;
			this.y = y;
			this.width = width;
			this.height = height;
		}

		// Computed values.
		// See https://developer.mozilla.org/en-US/docs/Web/API/DOMRect
		get top(): number {
			return this.height < 0 ? this.y + this.height : this.y;
		}

		get right(): number {
			return this.width < 0 ? this.x : this.x + this.width;
		}

		get bottom(): number {
			return this.height < 0 ? this.y : this.y + this.height;
		}

		get left(): number {
			return this.width < 0 ? this.x + this.width : this.x;
		}

		static fromRect(rectangle: DOMRectInit | undefined) {
			return new DOMRect(rectangle?.x, rectangle?.y, rectangle?.width, rectangle?.height);
		}

		toJSON() {
			return {
				x: this.x,
				y: this.y,
				width: this.width,
				height: this.height,
				top: this.top,
				right: this.right,
				bottom: this.bottom,
				left: this.left,
			};
		}
	}

	window.DOMRect = DOMRect;
})();
