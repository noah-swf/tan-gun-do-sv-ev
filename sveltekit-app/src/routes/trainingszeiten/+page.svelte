<script lang="ts">
    import TrainingszeitenSection from '../../components/sections/TrainingszeitenSection.svelte';
    import MapSection from '../../components/sections/MapSection.svelte';
    import SEO from '../../components/SEO.svelte';
    import type { PageData } from './$types';

    let { data }: { data: PageData } = $props();
</script>

<SEO title="Trainingszeiten" description="Unsere aktuellen Trainingszeiten und Orte für alle Altersgruppen." />

<main>
    <TrainingszeitenSection trainingszeiten={data.trainingszeiten} />
    <MapSection />
</main>
