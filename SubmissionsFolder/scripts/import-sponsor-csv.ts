import {
    readFileSync,
    writeFileSync,
    mkdirSync
} from 'node:fs';

import { dirname, resolve } from 'node:path';

import { parseSponsorCsv } from './import/sponsor-csv.ts';
import { generateSeedSql } from './import/seed-sql.ts';

function main() {
    const inputPath = resolve(
        process.argv[2] ?? 'data/pfas-filter-search-march26.csv'
    );

    const outputPath = resolve(
        process.argv[3] ?? 'data/generated/seed.sql'
    );

    console.log(`Reading CSV: ${inputPath}`);

    const csv = readFileSync(inputPath, 'utf8');

    if (csv.includes('\uFFFD')) {
        console.warn(
            'Warning: CSV contains Unicode replacement '
            + 'characters. Check the source file encoding.'
        );
    }

    const records = parseSponsorCsv(csv);

    console.log(`Parsed ${records.length} product records`);

    const agencyCounts = new Map<string, number>();
    const claimCounts = new Map<string, number>();

    for (const record of records) {
        const { certifier, claims } = record.certification;

        agencyCounts.set(
            certifier,
            (agencyCounts.get(certifier) ?? 0) + 1
        );

        for (const claim of claims) {
            claimCounts.set(
                claim.slug,
                (claimCounts.get(claim.slug) ?? 0) + 1
            );
        }
    }

    console.log('\nRecords by certification agency:');

    for (const [agency, count] of agencyCounts) {
        console.log(`  ${agency}: ${count}`);
    }

    console.log('\nRecords by contaminant claim:');

    for (const [claim, count] of claimCounts) {
        console.log(`  ${claim}: ${count}`);
    }

    const seedSql = generateSeedSql(records);

    mkdirSync(dirname(outputPath), {
        recursive: true
    });

    writeFileSync(outputPath, seedSql, 'utf8');

    console.log(`\nGenerated SQL: ${outputPath}`);
}

try {
    main();
} catch (error) {
    console.error('Import failed:', error);
    process.exitCode = 1;
}