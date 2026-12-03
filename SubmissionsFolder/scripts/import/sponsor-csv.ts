import { parse } from 'csv-parse/sync';

import type {
    Certifier,
    ContaminantClaim,
    FilterRecord
} from './types.ts';

const TOTAL_PFAS: ContaminantClaim = {
    name: 'Total PFAS',
    slug: 'total-pfas',
    claim: 'Total PFAS reduction'
};

const PFOA: ContaminantClaim = {
    name: 'PFOA',
    slug: 'pfoa',
    claim: 'PFOA reduction'
};

const PFOS: ContaminantClaim = {
    name: 'PFOS',
    slug: 'pfos',
    claim: 'PFOS reduction'
};

function optionalText(value: string): string | null {
    const normalized = value.trim();

    if (
        !normalized ||
        normalized === '-' ||
        normalized.toLowerCase() === 'n/a'
    ) {
        return null;
    }

    return normalized;
}

function optionalNumber(value: string): number | null {
    const text = optionalText(value);

    if (text === null) {
        return null;
    }

    // Handles capacities such as "106,570".
    const number = Number(text.replaceAll(',', ''));

    if (!Number.isFinite(number) || number < 0) {
        throw new Error(`Invalid numeric value: ${value}`);
    }

    return number;
}

function optionalBoolean(value: string): boolean | null {
    switch (value.trim().toLowerCase()) {
        case 'yes':
            return true;

        case 'no':
            return false;

        case '':
        case '-':
        case 'n/a':
            return null;

        default:
            throw new Error(`Invalid boolean value: ${value}`);
    }
}

function optionalUrl(value: string): string | null {
    const text = optionalText(value);

    if (text === null) {
        return null;
    }

    try {
        const url = new URL(text);

        if (
            url.protocol === 'https:' ||
            url.protocol === 'http:'
        ) {
            return text;
        }
    } catch {
        // Some cells contain text instead of a URL.
    }

    return null;
}

function normalizeConfiguration(
    value: string
): string | null {
    const text = optionalText(value);

    if (text === null) {
        return null;
    }

    const normalized = text.toLowerCase();

    const configurations: Record<string, string> = {
        'whole home system': 'whole-home',
        'whole-home system': 'whole-home',
        'under-sink': 'under-sink',
        'countertop': 'countertop',
        'faucet mount': 'faucet-mount',
        'smart faucet': 'smart-faucet',
        'pour through': 'pour-through',
        'filtered straw': 'filtered-straw',
        'water fountain filter': 'water-fountain'
    };

    return configurations[normalized]
        ?? normalized.replace(/\s+/g, '-');
}

function isCertifier(value: string): value is Certifier {
    return (
        value === 'IAPMO' ||
        value === 'NSF' ||
        value === 'WQA'
    );
}

function parseSourceDate(value: string): Date {
    const match = value.match(
        /^Date last updated:\s*(\d+)\/(\d+)\/(\d{4})$/i
    );

    if (!match) {
        throw new Error(`Invalid source date: ${value}`);
    }

    const month = Number(match[1]);
    const day = Number(match[2]);
    const year = Number(match[3]);

    const date = new Date(Date.UTC(year, month - 1, day));

    if (
        date.getUTCMonth() !== month - 1 ||
        date.getUTCDate() !== day ||
        date.getUTCFullYear() !== year
    ) {
        throw new Error(`Invalid source date: ${value}`);
    }

    return date;
}

export function parseSponsorCsv(
    csv: string
): FilterRecord[] {
    const rows = parse(csv, {
        bom: true,
        trim: true,
        skip_empty_lines: true,
        relax_column_count: true
    }) as string[][];

    const records: FilterRecord[] = [];

    let currentCertifier: Certifier | null = null;
    let currentClaims: ContaminantClaim[] = [TOTAL_PFAS];
    let sourceDate: Date | null = null;
    let readingProducts = false;

    for (const [index, row] of rows.entries()) {
        const firstCell = row[0]?.trim() ?? '';

        // Ignore entirely empty spreadsheet rows.
        if (row.every((cell) => !cell.trim())) {
            continue;
        }

        // Document metadata.
        if (firstCell.startsWith('Date last updated:')) {
            sourceDate = parseSourceDate(firstCell);
            continue;
        }

        // Agency section headings.
        if (
            isCertifier(firstCell) &&
            row.slice(1).every((cell) => !cell.trim())
        ) {
            currentCertifier = firstCell;
            currentClaims = [TOTAL_PFAS];
            readingProducts = false;
            continue;
        }

        // Special final section.
        //
        // Although it follows NSF in the spreadsheet,
        // its records link to IAPMO certification listings.
        if (
            firstCell.startsWith(
                'Other POE systems for consideration'
            )
        ) {
            currentCertifier = 'IAPMO';
            currentClaims = [PFOA, PFOS];
            readingProducts = true;
            continue;
        }

        // Repeated table headers.
        if (
            firstCell === 'Company' &&
            row[1] === 'Brand' &&
            row[2] === 'Model'
        ) {
            readingProducts = true;
            continue;
        }

        // Skip metadata before a product table begins.
        if (!readingProducts) {
            continue;
        }

        if (!currentCertifier) {
            throw new Error(
                `CSV row ${index + 1}: missing certifier`
            );
        }

        // Product rows must match the known column layout.
        if (row.length !== 12) {
            throw new Error(
                `CSV row ${index + 1}: expected 12 columns, `
                + `got ${row.length}`
            );
        }

        const [
            company,
            brand,
            model,
            type,
            description,
            reverseOsmosis,
            flowRate,
            capacity,
            standard,
            notes,
            purchaseUrl,
            certificationUrl
        ] = row;

        if (!company || !model || !standard) {
            throw new Error(
                `CSV row ${index + 1}: missing company, `
                + `model, or standard`
            );
        }

        try {
            const claims = /PFOA\s*[/, ]+\s*PFOS\s+only/i
                .test(notes)
                ? [PFOA, PFOS]
                : [...currentClaims];

            records.push({
                product: {
                    manufacturer: company.trim(),
                    brand: optionalText(brand),
                    model: model.trim(),

                    type: optionalText(type),
                    configuration:
                        normalizeConfiguration(description),

                    reverseOsmosis:
                        optionalBoolean(reverseOsmosis),

                    capacityGallons:
                        optionalNumber(capacity),

                    flowRateGpm:
                        optionalNumber(flowRate),

                    purchaseUrl:
                        optionalUrl(purchaseUrl)
                },

                certification: {
                    certifier: currentCertifier,
                    standard: standard.trim(),

                    certificationUrl:
                        optionalUrl(certificationUrl),

                    sourceCheckedAt: sourceDate,
                    sourceType: 'sponsor_csv',

                    claims
                }
            });
        } catch (error) {
            throw new Error(
                `CSV row ${index + 1}: ${String(error)}`
            );
        }
    }

    if (records.length === 0) {
        throw new Error('No product records found in CSV');
    }

    return records;
}