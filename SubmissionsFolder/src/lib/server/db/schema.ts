import {
	index,
	integer,
	real,
	sqliteTable,
	text,
	uniqueIndex
} from 'drizzle-orm/sqlite-core';

// -----------------------------------------------------------------------------
// Legacy table
//
// Retained temporarily because the existing health-check endpoint uses it.
// Can be removed in a later migration.
// -----------------------------------------------------------------------------

export const filter = sqliteTable('filter', {
	id: integer('id').primaryKey(),
	name: text('name').notNull(),
	brand: text('brand').notNull(),
	certifier: text('certifier', {
		enum: ['NSF', 'IAPMO', 'WQA']
	}).notNull(),
	createdAt: integer('created_at', {
		mode: 'timestamp'
	})
		.notNull()
		.$defaultFn(() => new Date())
});

// -----------------------------------------------------------------------------
// Products
//
// Represents a specific water filter model.
//
// Product information is kept separate from certification information because
// a single product may have multiple certifications from different agencies.
// -----------------------------------------------------------------------------

export const products = sqliteTable('products', {
	id: integer('id').primaryKey({ autoIncrement: true }),

	manufacturer: text('manufacturer').notNull(),
	brand: text('brand'),
	model: text('model').notNull(),

	// Point-of-use (POU), point-of-entry (POE), etc.
	type: text('type'),

	// Under-sink, countertop, whole-home, etc.
	configuration: text('configuration'),

	reverseOsmosis: integer('reverse_osmosis', {
		mode: 'boolean'
	}),

	capacityGallons: real('capacity_gallons'),
	flowRateGpm: real('flow_rate_gpm'),

	purchaseUrl: text('purchase_url')
});

// -----------------------------------------------------------------------------
// Contaminants
//
// Canonical list of searchable contaminants.
//
// Only contaminants associated with available certification claims should
// appear as search options in the frontend.
// -----------------------------------------------------------------------------

export const contaminants = sqliteTable('contaminants', {
	id: integer('id').primaryKey({ autoIncrement: true }),

	name: text('name').notNull(),

	// URL-friendly identifier, e.g. "lead", "pfoa", "pfos".
	slug: text('slug').notNull().unique()
});

// -----------------------------------------------------------------------------
// Certifications
//
// Represents a certification record associated with a product.
//
// Multiple certification records may exist for the same product.
// -----------------------------------------------------------------------------

export const certifications = sqliteTable(
	'certifications',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),

		productId: integer('product_id')
			.notNull()
			.references(() => products.id),

		certifier: text('certifier', {
			enum: ['NSF', 'IAPMO', 'WQA']
		}).notNull(),

		// Example: "NSF/ANSI 53-2021"
		standard: text('standard').notNull(),

		// Link to the certification agency's supporting record.
		certificationUrl: text('certification_url'),

		// Date when the source was last checked, if known.
		sourceCheckedAt: integer('source_checked_at', {
			mode: 'timestamp'
		}),

		// Distinguish imported sponsor records from agency records
		// independently retrieved or checked by the aggregation team.
		sourceType: text('source_type', {
			enum: ['sponsor_csv', 'certification_database']
		}).notNull()
	},
	(table) => [
		index('certifications_product_idx').on(table.productId)
	]
);

// -----------------------------------------------------------------------------
// Certification claims
//
// Associates a certification record with the specific contaminants that
// certification covers.
//
// A certification standard alone does not imply certification for every
// contaminant covered by that standard.
// -----------------------------------------------------------------------------

export const certificationClaims = sqliteTable(
	'certification_claims',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),

		certificationId: integer('certification_id')
			.notNull()
			.references(() => certifications.id),

		contaminantId: integer('contaminant_id')
			.notNull()
			.references(() => contaminants.id),

		// Example: "Lead reduction" or "PFOA/PFOS reduction".
		claim: text('claim').notNull()
	},
	(table) => [
		uniqueIndex('certification_contaminant_idx').on(
			table.certificationId,
			table.contaminantId
		),

		index('claims_contaminant_idx').on(
			table.contaminantId
		)
	]
);