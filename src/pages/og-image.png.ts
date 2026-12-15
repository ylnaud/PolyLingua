import type { APIRoute } from 'astro';
import { ogPngResponse } from '../lib/ogImages';
export const GET: APIRoute = () => ogPngResponse('og-image');
