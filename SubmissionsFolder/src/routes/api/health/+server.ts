import { filter } from '#lib/server/db/schema.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals }) => {
    const rows = await locals.db
        .select()
        .from(filter);

    return Response.json({
        status: 'ok',
        filterCount: rows.length
    });
};