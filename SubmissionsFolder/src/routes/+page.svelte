<script lang="ts">
    import type { PageProps } from './$types';

    import SearchForm from '#lib/components/SearchForm.svelte';
    import FilterResults from '#lib/components/FilterResults.svelte';

    let { data }: PageProps = $props();

    let selectedContaminantName = $derived(
        data.contaminants.find(
            (contaminant) =>
                contaminant.slug === data.selectedContaminant
        )?.name
    );
</script>

<svelte:head>
    <title>Water Filter Finder</title>

    <meta
        name="description"
        content="Find water filters based on contaminant reduction
                 claims from recognized certification agencies."
    />
</svelte:head>

<div class="min-h-screen bg-base-200">

    <!-- Navigation -->
    <header class="border-b border-base-300 bg-base-100">
        <div class="mx-auto flex h-16 max-w-7xl items-center px-5">
            <a href="/" class="text-xl font-bold">
                Filter Finder
            </a>
        </div>
    </header>

    <main class="mx-auto max-w-7xl px-5 py-10">

        <!-- Introduction -->
        <section class="mb-8 max-w-3xl">
            <h1 class="text-3xl font-bold tracking-tight md:text-4xl">
                Find a water filter for your needs
            </h1>

            <p class="mt-3 text-lg text-base-content/70">
                Search water filters by contaminant using
                certification information from NSF, WQA,
                and IAPMO.
            </p>
        </section>

        <!-- Search controls -->
        <SearchForm
            contaminants={data.contaminants}
            configurations={data.configurations}
            selectedContaminant={data.selectedContaminant}
            selectedConfiguration={data.selectedConfiguration}
            selectedMinCapacity={data.selectedMinCapacity}
        />

        <!-- Results -->
        <div class="mt-8">
            {#if data.validationError}

                <div class="alert alert-error" role="alert">
                    {data.validationError}
                </div>

            {:else}

                {#if data.hasSearched && data.results.some(
                    (result) => result.certifications.some(
                        (certification) =>
                            certification.sourceType === 'sponsor_csv'
                    )
                )}
                    <div class="alert alert-info mb-6">
                        <span class="text-sm">
                            Some results are based on historical
                            sponsor-provided data. Consult the original
                            certification listings to confirm current
                            certification status and reduction claims.
                        </span>
                    </div>
                {/if}

                <FilterResults
                    results={data.results}
                    hasSearched={data.hasSearched}
                    contaminantName={selectedContaminantName}
                />

            {/if}
        </div>

    </main>

    <!-- Footer -->
    <footer class="mt-12 border-t border-base-300 bg-base-100">
        <div class="mx-auto max-w-7xl px-5 py-8">
            <p class="font-medium">
                Filter Finder
            </p>

            <p class="mt-2 max-w-2xl text-sm text-base-content/60">
                Filter Finder provides information from available
                certification records. It does not independently
                test water filters or guarantee their performance
                under specific water conditions.
            </p>
        </div>
    </footer>

</div>