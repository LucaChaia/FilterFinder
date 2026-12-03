<script lang="ts">
    import FilterCard from './FilterCard.svelte';

    import type {
        FilterSearchResult
    } from '#lib/types/search.ts';

    interface Props {
        results: FilterSearchResult[];
        hasSearched: boolean;
        contaminantName: string | undefined;
    }

    let {
        results,
        hasSearched,
        contaminantName
    }: Props = $props();
</script>

<section aria-label="Filter search results">
    {#if !hasSearched}

        <div class="rounded-xl border border-dashed border-base-300 p-12 text-center">
            <h2 class="text-lg font-semibold">
                Find the right filter for your water
            </h2>

            <p class="mx-auto mt-2 max-w-md text-base-content/60">
                Select a contaminant above to explore filters
                with matching certification records.
            </p>
        </div>

    {:else if results.length === 0}

        <div class="rounded-xl border border-base-300 bg-base-100 p-12 text-center">
            <h2 class="text-lg font-semibold">
                No matching filters found
            </h2>

            <p class="mx-auto mt-2 max-w-md text-base-content/60">
                Try selecting a different filter type or
                lowering the minimum capacity.
            </p>

            <p class="mx-auto mt-3 max-w-md text-sm text-base-content/60">
                No results does not necessarily mean that no
                suitable products exist. Our database may not
                contain every available certification.
            </p>
        </div>

    {:else}

        <div class="mb-5">
            <h2 class="text-xl font-semibold">
                {results.length}
                {results.length === 1 ? 'matching filter' : 'matching filters'}
            </h2>

            {#if contaminantName}
                <p class="mt-1 text-sm text-base-content/70">
                    Showing results for {contaminantName}
                </p>
            {/if}
        </div>

        <div class="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {#each results as filter (filter.id)}
                <FilterCard {filter} />
            {/each}
        </div>

    {/if}
</section>