import type {
    FilterRecord,
    ProductRecord,
    CertificationRecord
} from './types.ts';

type SqlValue = string | number | boolean | null;

function sql(value: SqlValue): string {
    if (value === null) {
        return 'NULL';
    }

    if (typeof value === 'boolean') {
        return value ? '1' : '0';
    }

    if (typeof value === 'number') {
        if (!Number.isFinite(value)) {
            throw new Error(`Invalid SQL number: ${value}`);
        }

        return String(value);
    }

    // Escape single quotes in SQL string literals.
    return `'${value.replaceAll("'", "''")}'`;
}

function productPredicate(product: ProductRecord): string {
    return [
        `manufacturer = ${sql(product.manufacturer)}`,
        `brand IS ${sql(product.brand)}`,
        `model = ${sql(product.model)}`
    ].join(' AND ');
}

function productId(product: ProductRecord): string {
    return `(
        SELECT id
        FROM products
        WHERE ${productPredicate(product)}
        LIMIT 1
    )`;
}

function certificationPredicate(
    product: ProductRecord,
    certification: CertificationRecord
): string {
    return [
        `product_id = ${productId(product)}`,
        `certifier = ${sql(certification.certifier)}`,
        `standard = ${sql(certification.standard)}`,
        `certification_url IS ${sql(
            certification.certificationUrl
        )}`,
        `source_type = ${sql(certification.sourceType)}`
    ].join(' AND ');
}

function certificationId(
    product: ProductRecord,
    certification: CertificationRecord
): string {
    return `(
        SELECT id
        FROM certifications
        WHERE ${certificationPredicate(
        product,
        certification
    )}
        LIMIT 1
    )`;
}

function insertProduct(product: ProductRecord): string {
    const values = [
        product.manufacturer,
        product.brand,
        product.model,
        product.type,
        product.configuration,
        product.reverseOsmosis,
        product.capacityGallons,
        product.flowRateGpm,
        product.purchaseUrl
    ].map(sql).join(', ');

    return `
INSERT INTO products (
    manufacturer,
    brand,
    model,
    type,
    configuration,
    reverse_osmosis,
    capacity_gallons,
    flow_rate_gpm,
    purchase_url
)
SELECT ${values}
WHERE NOT EXISTS (
    SELECT 1
    FROM products
    WHERE ${productPredicate(product)}
);
`.trim();
}

function insertCertification(
    product: ProductRecord,
    certification: CertificationRecord
): string {
    // Drizzle integer timestamp mode stores Unix seconds.
    const sourceCheckedAt =
        certification.sourceCheckedAt === null
            ? null
            : Math.floor(
                certification.sourceCheckedAt.getTime() / 1000
            );

    return `
INSERT INTO certifications (
    product_id,
    certifier,
    standard,
    certification_url,
    source_checked_at,
    source_type
)
SELECT
    ${productId(product)},
    ${sql(certification.certifier)},
    ${sql(certification.standard)},
    ${sql(certification.certificationUrl)},
    ${sql(sourceCheckedAt)},
    ${sql(certification.sourceType)}
WHERE NOT EXISTS (
    SELECT 1
    FROM certifications
    WHERE ${certificationPredicate(
        product,
        certification
    )}
);
`.trim();
}

export function generateSeedSql(
    records: FilterRecord[]
): string {
    const statements: string[] = [
        '-- Generated water filter seed data.',
        '-- Do not edit manually.'
    ];

    for (const { product, certification } of records) {
        statements.push(insertProduct(product));

        statements.push(
            insertCertification(product, certification)
        );

        for (const claim of certification.claims) {
            // Contaminant slugs already have a unique
            // constraint in our Drizzle schema.
            statements.push(`
INSERT INTO contaminants (name, slug)
VALUES (${sql(claim.name)}, ${sql(claim.slug)})
ON CONFLICT (slug) DO NOTHING;
`.trim());

            // The certification/contaminant pair also
            // has a unique constraint.
            statements.push(`
INSERT INTO certification_claims (
    certification_id,
    contaminant_id,
    claim
)
SELECT
    ${certificationId(product, certification)},
    id,
    ${sql(claim.claim)}
FROM contaminants
WHERE slug = ${sql(claim.slug)}
ON CONFLICT (
    certification_id,
    contaminant_id
) DO NOTHING;
`.trim());
        }
    }

    return statements.join('\n\n') + '\n';
}