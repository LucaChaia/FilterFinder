import type { RequestHandler } from './$types';

import {
    getAvailableConfigurations
} from '#lib/server/search/queries.ts';

export const GET: RequestHandler = async ({ locals }) => {
    const configurations = await getAvailableConfigurations(
        locals.db
    );

    return Response.json(configurations);
};