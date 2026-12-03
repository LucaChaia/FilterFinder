<script lang="ts">
    import type {
        FilterSearchResult
    } from '#lib/types/search.ts';

    interface Props {
        filter: FilterSearchResult;
    }

    let { filter }: Props = $props();

    const numberFormatter = new Intl.NumberFormat('en-US');

    const dateFormatter = new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC'
    });

    function formatNumber(
        value: number | null,
        unit: string
    ): string {
        if (value === null) {
            return 'Not available';
        }

        return `${numberFormatter.format(value)} ${unit}`;
    }

    function formatConfiguration(
        value: string | null
    ): string {
        if (value === null) {
            return 'Not available';
        }

        const label = value.replaceAll('-', ' ');

        return label.charAt(0).toUpperCase() + label.slice(1);
    }

    function formatDate(value: Date | null): string {
        if (value === null) {
            return 'Unknown';
        }

        return dateFormatter.format(value);
    }

    function safeUrl(value: string | null): string | null {
        if (!value) {
            return null;
        }

        try {
            const url = new URL(value);

            return ['http:', 'https:'].includes(url.protocol)
                ? url.href
                : null;
        } catch {
            return null;
        }
    }
</script>

<article class="card border border-base-300 bg-base-100 shadow-sm">
    <div class="card-body gap-5">

        <!-- Product identification -->
        <div>
            <p class="text-sm font-medium text-base-content/60">
                {filter.brand ?? filter.manufacturer}
            </p>

            <h3 class="mt-1 text-xl font-semibold">
                {filter.model}
            </h3>

            {#if filter.brand && filter.brand !== filter.manufacturer}
                <p class="mt-1 text-sm text-base-content/60">
                    Manufactured by {filter.manufacturer}
                </p>
            {/if}
        </div>

        <!-- Product badges -->
        <div class="flex flex-wrap gap-2">
            {#if filter.configuration}
                <span class="badge badge-outline">
                    {formatConfiguration(filter.configuration)}
                </span>
            {/if}

            {#if filter.type}
                <span class="badge badge-outline">
                    {filter.type}
                </span>
            {/if}

            {#if filter.reverseOsmosis === true}
                <span class="badge badge-outline">
                    Reverse osmosis
                </span>
            {/if}
        </div>

        <!-- Product specifications -->
        <dl class="grid grid-cols-2 gap-4 rounded-lg bg-base-200 p-4">
            <div>
                <dt class="text-sm text-base-content/60">
                    Rated capacity
                </dt>

                <dd class="mt-1 font-semibold">
                    {formatNumber(filter.capacityGallons, 'gal')}
                </dd>
            </div>

            <div>
                <dt class="text-sm text-base-content/60">
                    Flow rate
                </dt>

                <dd class="mt-1 font-semibold">
                    {formatNumber(filter.flowRateGpm, 'GPM')}
                </dd>
            </div>
        </dl>

        <!-- Certification evidence -->
        <div class="flex flex-col gap-3">
            <h4 class="font-semibold">
                Matching certification records
            </h4>

            {#each filter.certifications as certification (certification.id)}
                <div class="rounded-lg border border-base-300 p-4">
                    <div class="flex flex-wrap items-center gap-2">
                        <span class="badge badge-primary">
                            {certification.certifier}
                        </span>

                        <span class="text-sm font-medium">
                            {certification.standard}
                        </span>
                    </div>

                    <p class="mt-2 font-medium">
                        {certification.claim}
                    </p>

                    {#if certification.sourceType === 'sponsor_csv'}
                        <p class="mt-1 text-xs text-base-content/60">
                            Sponsor-provided research snapshot
                        </p>

                        <p class="text-xs text-base-content/60">
                            Dataset date:
                            {formatDate(certification.sourceCheckedAt)}
                        </p>
                    {:else}
                        <p class="mt-1 text-xs text-base-content/60">
                            Source checked:
                            {formatDate(certification.sourceCheckedAt)}
                        </p>
                    {/if}

                    {#if safeUrl(certification.certificationUrl)}
                        <a
                            href={safeUrl(certification.certificationUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            class="link link-primary mt-3 inline-block text-sm"
                        >
                            View certification listing ↗
                        </a>
                    {/if}
                </div>
            {/each}
        </div>

        <!-- External product link -->
        {#if safeUrl(filter.purchaseUrl)}
            <div class="card-actions mt-auto">
                <a
                    href={safeUrl(filter.purchaseUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    class="btn btn-outline w-full"
                >
                    Visit product website ↗
                </a>
            </div>
        {/if}
    </div>
</article>