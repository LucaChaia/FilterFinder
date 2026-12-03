import {
    and,
    asc,
    eq,
    gte,
    isNotNull,
    type SQL
} from 'drizzle-orm';

import type { DrizzleClient } from '#lib/server/db/index.ts';

import {
    products,
    contaminants,
    certifications,
    certificationClaims
} from '#lib/server/db/schema.ts';

import type {
    ContaminantOption,
    ConfigurationOption,
    FilterSearchParams,
    FilterSearchResult
} from '#lib/types/search.ts';

/**
 * Returns contaminants that have at least one associated
 * product certification claim.
 */
export async function getAvailableContaminants(
    db: DrizzleClient
): Promise<ContaminantOption[]> {
    return db
        .selectDistinct({
            name: contaminants.name,
            slug: contaminants.slug
        })
        .from(contaminants)
        .innerJoin(
            certificationClaims,
            eq(
                contaminants.id,
                certificationClaims.contaminantId
            )
        )
        .orderBy(asc(contaminants.name));
}

/**
 * Returns configurations represented by products with
 * certification claims in the database.
 */
export async function getAvailableConfigurations(
    db: DrizzleClient
): Promise<ConfigurationOption[]> {
    const rows = await db
        .selectDistinct({
            configuration: products.configuration
        })
        .from(products)
        .innerJoin(
            certifications,
            eq(products.id, certifications.productId)
        )
        .innerJoin(
            certificationClaims,
            eq(
                certifications.id,
                certificationClaims.certificationId
            )
        )
        .where(isNotNull(products.configuration))
        .orderBy(asc(products.configuration));

    return rows
        .map((row) => row.configuration)
        .filter(
            (value): value is ConfigurationOption =>
                value !== null
        );
}

/**
 * Searches products using contaminant reduction claims,
 * optional product configuration, and minimum capacity.
 *
 * Each product appears once, with all certification
 * records matching the requested contaminant.
 */
export async function searchFilters(
    db: DrizzleClient,
    params: FilterSearchParams
): Promise<FilterSearchResult[]> {
    const conditions: SQL[] = [
        eq(contaminants.slug, params.contaminant)
    ];

    if (params.configuration !== undefined) {
        conditions.push(
            eq(products.configuration, params.configuration)
        );
    }

    if (params.minCapacity !== undefined) {
        conditions.push(
            gte(products.capacityGallons, params.minCapacity)
        );
    }

    const rows = await db
        .select({
            product: products,
            certification: certifications,
            claim: certificationClaims.claim
        })
        .from(products)
        .innerJoin(
            certifications,
            eq(products.id, certifications.productId)
        )
        .innerJoin(
            certificationClaims,
            eq(
                certifications.id,
                certificationClaims.certificationId
            )
        )
        .innerJoin(
            contaminants,
            eq(
                certificationClaims.contaminantId,
                contaminants.id
            )
        )
        .where(and(...conditions))
        .orderBy(
            asc(products.brand),
            asc(products.model),
            asc(products.id),
            asc(certifications.id)
        );

    const results = new Map<number, FilterSearchResult>();

    for (const row of rows) {
        let result = results.get(row.product.id);

        if (!result) {
            result = {
                ...row.product,
                certifications: []
            };

            results.set(row.product.id, result);
        }

        const {
            productId: _productId,
            ...certification
        } = row.certification;

        result.certifications.push({
            ...certification,
            claim: row.claim
        });
    }

    return Array.from(results.values());
}