<script lang="ts">
    import type {
        ContaminantOption,
        ConfigurationOption
    } from '#lib/types/search.ts';

    interface Props {
        contaminants: ContaminantOption[];
        configurations: ConfigurationOption[];

        selectedContaminant: string;
        selectedConfiguration: string;
        selectedMinCapacity: string;
    }

    let {
        contaminants,
        configurations,
        selectedContaminant,
        selectedConfiguration,
        selectedMinCapacity
    }: Props = $props();

    const configurationLabels: Record<string, string> = {
        'under-sink': 'Under-sink',
        'whole-home': 'Whole-home',
        'countertop': 'Countertop',
        'faucet-mount': 'Faucet mount',
        'smart-faucet': 'Smart faucet',
        'pour-through': 'Pour-through',
        'filtered-straw': 'Filtered straw',
        'water-fountain': 'Water fountain'
    };

    function configurationLabel(value: string): string {
        return configurationLabels[value]
            ?? value.replaceAll('-', ' ');
    }
</script>

<form
    method="GET"
    action="/"
    class="card border border-base-300 bg-base-100 shadow-sm"
>
    <div class="card-body gap-6">
        <div>
            <h2 class="card-title text-xl">
                Find a water filter
            </h2>

            <p class="mt-1 text-sm text-base-content/70">
                Select the contaminant you want to reduce.
                Narrow your results using the optional filters.
            </p>
        </div>

        <div class="grid grid-cols-1 gap-5 md:grid-cols-3">

            <!-- Contaminant -->
            <div class="flex flex-col gap-2">
                <label
                    for="contaminant"
                    class="font-medium"
                >
                    Contaminant
                    <span class="text-error">*</span>
                </label>

                <select
                    id="contaminant"
                    name="contaminant"
                    class="select w-full"
                    required
                >
                    <option
                        value=""
                        selected={selectedContaminant === ''}
                        disabled
                    >
                        Select a contaminant
                    </option>

                    {#each contaminants as contaminant}
                        <option
                            value={contaminant.slug}
                            selected={
                                selectedContaminant
                                === contaminant.slug
                            }
                        >
                            {contaminant.name}
                        </option>
                    {/each}
                </select>

                <p class="text-xs text-base-content/60">
                    The substance you want to reduce
                </p>
            </div>

            <!-- Filter configuration -->
            <div class="flex flex-col gap-2">
                <label
                    for="configuration"
                    class="font-medium"
                >
                    Filter type
                </label>

                <select
                    id="configuration"
                    name="configuration"
                    class="select w-full"
                >
                    <option
                        value=""
                        selected={selectedConfiguration === ''}
                    >
                        All filter types
                    </option>

                    {#each configurations as configuration}
                        <option
                            value={configuration}
                            selected={
                                selectedConfiguration
                                === configuration
                            }
                        >
                            {configurationLabel(configuration)}
                        </option>
                    {/each}
                </select>

                <p class="text-xs text-base-content/60">
                    Installation or filter configuration
                </p>
            </div>

            <!-- Minimum capacity -->
            <div class="flex flex-col gap-2">
                <label
                    for="minCapacity"
                    class="font-medium"
                >
                    Minimum capacity
                </label>

                <input
                    id="minCapacity"
                    name="minCapacity"
                    type="number"
                    min="0"
                    step="any"
                    placeholder="Any capacity"
                    value={selectedMinCapacity}
                    class="input w-full"
                />

                <p class="text-xs text-base-content/60">
                    Rated treatment capacity in gallons
                </p>
            </div>
        </div>

        <div class="flex flex-wrap items-center gap-3">
            <button
                type="submit"
                class="btn btn-primary"
                disabled={contaminants.length === 0}
            >
                Search filters
            </button>

            <a href="/" class="btn btn-ghost">
                Clear filters
            </a>
        </div>

        {#if contaminants.length === 0}
            <p class="text-sm text-warning">
                No contaminant data is currently available.
            </p>
        {/if}
    </div>
</form>