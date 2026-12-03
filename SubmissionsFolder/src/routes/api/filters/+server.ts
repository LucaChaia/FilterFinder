import type { RequestHandler } from './$types';

import type {
    FilterSearchResponse
} from '#lib/types/search.ts';

import {
    parseSearchParams,
    SearchValidationError
} from '#lib/server/search/params.ts';

import {
    searchFilters
} from '#lib/server/search/queries.ts';

export const GET: RequestHandler = async ({ locals, url }) => {
    try {
        const params = parseSearchParams(url.searchParams);

        const results = await searchFilters(locals.db, params);

        const response: FilterSearchResponse = {
            results,
            count: results.length
        };

        return Response.json(response);
    } catch (error) {
        if (error instanceof SearchValidationError) {
            return Response.json(
                { error: error.message },
                { status: 400 }
            );
        }

        throw error;
    }
};