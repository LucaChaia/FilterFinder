import type {
    products,
    certifications,
    contaminants,
    certificationClaims
} from '#lib/server/db/schema.ts';

export interface FilterSearchParams {
    contaminant: string;
    configuration?: string;
    minCapacity?: number;
}

export type Product = typeof products.$inferSelect;

export type ContaminantOption = Pick<
    typeof contaminants.$inferSelect,
    'name' | 'slug'
>;

export type ConfigurationOption = NonNullable<
    Product['configuration']
>;

export type CertificationResult = Omit<
    typeof certifications.$inferSelect,
    'productId'
> & {
    claim: (typeof certificationClaims.$inferSelect)['claim'];
};

export type FilterSearchResult = Product & {
    certifications: CertificationResult[];
};

export interface FilterSearchResponse {
    results: FilterSearchResult[];
    count: number;
}