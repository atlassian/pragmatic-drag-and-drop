import { once } from '../public-utils/once';

// using `cache` as our `isSafari()` result will not change in a browser

/**
 * Returns `true` if a `Safari` browser.
 * Returns `true` if the browser is running on iOS (they are all Safari).
 *
 * Use `isSafariOnIOS` if you want to check if something is Safari + iOS
 * */
export const isSafari: (this: unknown) => boolean = once(function isSafari(): boolean {
	if (
		typeof process !== 'undefined' &&
		process.env &&
		(process.env.NODE_ENV === 'test' || process.env.NODE_ENV === 'testing')
	) {
		return false;
	}

	const { userAgent } = navigator;
	return userAgent.includes('AppleWebKit') && !userAgent.includes('Chrome');
});
