import { once } from '../public-utils/once';

// using `cache` as our `isFirefox()` result will not change in a browser

/**
 * Returns `true` if a `Firefox` browser
 * */
export const isFirefox: (this: unknown) => boolean = once(function isFirefox(): boolean {
	if (
		typeof process !== 'undefined' &&
		process.env &&
		(process.env.NODE_ENV === 'test' || process.env.NODE_ENV === 'testing')
	) {
		return false;
	}

	return navigator.userAgent.includes('Firefox');
});
