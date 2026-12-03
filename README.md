# FilterFinder

## Local development

From the `SubmissionsFolder` directory, install dependencies:

```bash
npm ci
```

Initialize the local Cloudflare D1 database:

```bash
npm run cf:migrate
```

Import the sponsor-provided sample dataset:

```bash
npm run data:import
```

Start the development server:

```bash
npm run dev
```

## Database seed data

The sponsor CSV importer converts the sample PFAS dataset
into normalized product, certification, and contaminant
records.

To generate SQL without modifying the database:

```bash
npm run data:generate
```

To populate the local D1 database:

```bash
npm run data:seed
```

Repeated imports of the same dataset do not create additional
records during normal sequential development use.

The sponsor dataset is a historical research snapshot and
should not be treated as independently verified current
certification information.

## Importer tests

```bash
npm run test:import
```