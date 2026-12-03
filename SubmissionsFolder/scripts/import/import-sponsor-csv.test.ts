import assert from 'node:assert/strict';
import { test } from 'node:test';

import { parseSponsorCsv } from './sponsor-csv.ts';

const HEADER =
    'Company,Brand,Model,Type,Description,RO,'
    + 'Flow Rate (GPM),Capacity (gal),Standard,Notes,'
    + 'Purchase URL,Certification Listing';

test('parses sponsor metadata and agency sections', () => {
    const csv = [
        'PFAS Filter Search',
        'Date last updated: 3/31/2026',
        'IAPMO',
        HEADER,
        'Example,Brand,A-100,POU,Under-sink,No,'
        + '0.5,1000,NSF/ANSI 53-2024,,'
        + 'https://example.com,https://example.com/cert',
        'WQA',
        HEADER,
        'Example,Brand,A-200,POU,Countertop,Yes,'
        + '0.5,500,NSF/ANSI 53,,'
        + '-,https://example.com/cert2'
    ].join('\n');

    const records = parseSponsorCsv(csv);

    assert.equal(records.length, 2);

    assert.equal(
        records[0].certification.certifier,
        'IAPMO'
    );

    assert.equal(
        records[1].certification.certifier,
        'WQA'
    );

    assert.equal(
        records[0].product.capacityGallons,
        1000
    );

    assert.equal(
        records[0].certification.claims[0].slug,
        'total-pfas'
    );

    assert.equal(
        records[0].certification.sourceCheckedAt?.toISOString(),
        '2026-03-31T00:00:00.000Z'
    );
});

test('normalizes quoted fields and missing values', () => {
    const csv = [
        'IAPMO',
        HEADER,
        '"Example Company, Inc.",Brand,A-100,POE,'
        + 'Whole home system,,4.82,"106,570",'
        + 'NSF/ANSI 53-2021,,Not yet available?,'
        + 'https://example.com/cert'
    ].join('\n');

    const [record] = parseSponsorCsv(csv);

    assert.equal(
        record.product.manufacturer,
        'Example Company, Inc.'
    );

    assert.equal(record.product.capacityGallons, 106570);
    assert.equal(record.product.configuration, 'whole-home');
    assert.equal(record.product.reverseOsmosis, null);
    assert.equal(record.product.purchaseUrl, null);
});

test('preserves narrower PFOA/PFOS claims', () => {
    const csv = [
        'NSF',
        HEADER,
        'Other POE systems for consideration - PFOA/PFOS only',
        'Example,Brand,A-100,POE,Whole-home system,No,'
        + '4,100000,NSF/ANSI 53-2021,'
        + 'PFOA PFOS only,,https://example.com/cert'
    ].join('\n');

    const [record] = parseSponsorCsv(csv);

    assert.equal(
        record.certification.certifier,
        'IAPMO'
    );

    assert.deepEqual(
        record.certification.claims.map((claim) => claim.slug),
        ['pfoa', 'pfos']
    );
});

test('rejects invalid numeric fields', () => {
    const csv = [
        'IAPMO',
        HEADER,
        'Example,Brand,A-100,POU,Under-sink,No,'
        + '0.5,invalid,NSF/ANSI 53-2024,,,'
    ].join('\n');

    assert.throws(
        () => parseSponsorCsv(csv),
        /Invalid numeric value/
    );
});