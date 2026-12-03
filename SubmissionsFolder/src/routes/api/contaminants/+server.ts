import type { RequestHandler } from './$types';

import {
    getAvailableContaminants
} from '#lib/server/search/queries.ts';

export const GET: RequestHandler = async ({ locals }) => {
    const contaminants = await getAvailableContaminants(
        locals.db
    );

    return Response.json(contaminants);
};