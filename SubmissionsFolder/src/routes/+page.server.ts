import type { PageServerLoad } from './$types';

import {
    getAvailableContaminants,
    getAvailableConfigurations,
    searchFilters
} from '#lib/server/search/queries.ts';

import {
    parseSearchParams,
    SearchValidationError
} from '#lib/server/search/params.ts';

import type {
    FilterSearchResult
} from '#lib/types/search.ts';

export const load: PageServerLoad = async ({ locals, url }) => {
    const [contaminants, configurations] = await Promise.all([
        getAvailableContaminants(locals.db),
        getAvailableConfigurations(locals.db)
    ]);

    const selectedContaminant =
        url.searchParams.get('contaminant') ?? '';

    const selectedConfiguration =
        url.searchParams.get('configuration') ?? '';

    const selectedMinCapacity =
        url.searchParams.get('minCapacity') ?? '';

    const hasSearched = url.searchParams.has('contaminant');

    let results: FilterSearchResult[] = [];
    let validationError: string | null = null;

    if (hasSearched) {
        try {
            const params = parseSearchParams(url.searchParams);

            results = await searchFilters(locals.db, params);
        } catch (error) {
            if (error instanceof SearchValidationError) {
                validationError = error.message;
            } else {
                throw error;
            }
        }
    }

    return {
        contaminants,
        configurations,

        selectedContaminant,
        selectedConfiguration,
        selectedMinCapacity,

        hasSearched,
        validationError,
        results
    };
};