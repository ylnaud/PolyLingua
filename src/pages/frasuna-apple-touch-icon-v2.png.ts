import type { APIRoute } from 'astro';
import { FRASUNA_ICON_BASE64, frasunaPngResponse } from '../lib/frasunaIcons';

export const GET: APIRoute = () => frasunaPngResponse(FRASUNA_ICON_BASE64.appleTouchIcon);
