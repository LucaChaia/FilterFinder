import type { FilterSearchParams } from '#lib/types/search.ts';

export class SearchValidationError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'SearchValidationError';
    }
}

export function parseSearchParams(
    params: URLSearchParams
): FilterSearchParams {
    const contaminant = params.get('contaminant')?.trim();

    const configuration = params.get('configuration')?.trim();

    const rawMinCapacity = params.get('minCapacity')?.trim();

    if (!contaminant) {
        throw new SearchValidationError(
            'A contaminant must be specified'
        );
    }

    let minCapacity: number | undefined;

    if (rawMinCapacity) {
        minCapacity = Number(rawMinCapacity);

        if (!Number.isFinite(minCapacity) || minCapacity < 0) {
            throw new SearchValidationError(
                'Minimum capacity must be a non-negative number'
            );
        }
    }

    return {
        contaminant,
        configuration: configuration || undefined,
        minCapacity
    };
}