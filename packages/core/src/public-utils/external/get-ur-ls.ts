import { URLMediaType } from '../../util/media-types/url-media-type';
import type { ContainsSource } from './native-types';
import { firefoxURLType } from './url';

export function getURLs({ source }: ContainsSource): string[] {
	const standard: string | null = source.getStringData(URLMediaType);

	if (standard != null) {
		return (
			standard
				// You can have multiple urls split by CR+LF (EOL) or LF
				// - CR: Carriage Return '\r'
				// - LF: Line Feed '\n'
				// - EOL: End of Line '\r\n'
				.split(/\r?\n/)
				// a uri-list can have comment lines starting with '#'
				// and trailing/empty lines (RFC 2483), so remove those
				.filter((piece) => piece.length > 0 && !piece.startsWith('#'))
		);
	}

	const fallback: string | null = source.getStringData(firefoxURLType);

	if (fallback != null) {
		return (
			fallback
				// Values are split by a single LF: Line Feed (`\n`) character.
				// It's not clear from the "text/x-moz-url" documentation that
				// it's use `\n` and not `\r\n`, but based on testing and some
				// Github code searches it seems like `\n` is correct.
				// https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API/Recommended_drag_types#dragging_links
				.split(/\r?\n/)
				// Every second line is the title of the url previous url.
				// We are ignoring the page titles and any trailing empty line in this helper
				.filter((piece, index) => index % 2 === 0 && piece.length > 0)
		);
	}

	return [];
}
