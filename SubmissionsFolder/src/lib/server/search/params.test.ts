import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
    parseSearchParams,
    SearchValidationError
} from './params.ts';

test('parses a contaminant-only search', () => {
    const params = new URLSearchParams({
        contaminant: 'total-pfas'
    });

    assert.deepEqual(parseSearchParams(params), {
        contaminant: 'total-pfas',
        configuration: undefined,
        minCapacity: undefined
    });
});

test('parses all search parameters', () => {
    const params = new URLSearchParams({
        contaminant: 'total-pfas',
        configuration: 'under-sink',
        minCapacity: '1000'
    });

    assert.deepEqual(parseSearchParams(params), {
        contaminant: 'total-pfas',
        configuration: 'under-sink',
        minCapacity: 1000
    });
});

test('ignores empty optional parameters', () => {
    const params = new URLSearchParams({
        contaminant: 'total-pfas',
        configuration: '',
        minCapacity: ''
    });

    assert.deepEqual(parseSearchParams(params), {
        contaminant: 'total-pfas',
        configuration: undefined,
        minCapacity: undefined
    });
});

test('rejects a missing contaminant', () => {
    assert.throws(
        () => parseSearchParams(new URLSearchParams()),
        SearchValidationError
    );
});

test('rejects an empty contaminant', () => {
    const params = new URLSearchParams({
        contaminant: '   '
    });

    assert.throws(
        () => parseSearchParams(params),
        SearchValidationError
    );
});

test('rejects a negative minimum capacity', () => {
    const params = new URLSearchParams({
        contaminant: 'total-pfas',
        minCapacity: '-100'
    });

    assert.throws(
        () => parseSearchParams(params),
        SearchValidationError
    );
});

test('rejects non-numeric minimum capacity', () => {
    const params = new URLSearchParams({
        contaminant: 'total-pfas',
        minCapacity: 'abc'
    });

    assert.throws(
        () => parseSearchParams(params),
        SearchValidationError
    );
});

test('rejects infinite minimum capacity', () => {
    const params = new URLSearchParams({
        contaminant: 'total-pfas',
        minCapacity: 'Infinity'
    });

    assert.throws(
        () => parseSearchParams(params),
        SearchValidationError
    );
});

test('accepts a minimum capacity of zero', () => {
    const params = new URLSearchParams({
        contaminant: 'total-pfas',
        minCapacity: '0'
    });

    assert.equal(
        parseSearchParams(params).minCapacity,
        0
    );
});

test('trims search parameter whitespace', () => {
    const params = new URLSearchParams({
        contaminant: ' total-pfas ',
        configuration: ' under-sink ',
        minCapacity: ' 1000 '
    });

    assert.deepEqual(parseSearchParams(params), {
        contaminant: 'total-pfas',
        configuration: 'under-sink',
        minCapacity: 1000
    });
});