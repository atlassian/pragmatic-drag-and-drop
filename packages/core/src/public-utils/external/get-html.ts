import { HTMLMediaType } from '../../util/media-types/html-media-type';
import type { ContainsSource } from './native-types';

export function getHTML({ source }: ContainsSource): string | null {
	return source.getStringData(HTMLMediaType);
}
