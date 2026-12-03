export type Certifier = 'NSF' | 'IAPMO' | 'WQA';

export interface ProductRecord {
    manufacturer: string;
    brand: string | null;
    model: string;

    type: string | null;
    configuration: string | null;

    reverseOsmosis: boolean | null;

    capacityGallons: number | null;
    flowRateGpm: number | null;

    purchaseUrl: string | null;
}

export interface ContaminantClaim {
    name: string;
    slug: string;
    claim: string;
}

export interface CertificationRecord {
    certifier: Certifier;
    standard: string;
    certificationUrl: string | null;

    sourceCheckedAt: Date | null;
    sourceType: 'sponsor_csv' | 'certification_database';

    claims: ContaminantClaim[];
}

export interface FilterRecord {
    product: ProductRecord;
    certification: CertificationRecord;
}