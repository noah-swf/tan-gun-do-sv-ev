<script lang="ts">
  import { onMount } from 'svelte';
  import { hasMapConsent, revokeMapConsent } from '$lib/mapConsent';

  let granted = false;

  onMount(() => {
    granted = hasMapConsent();
  });

  function revoke() {
    revokeMapConsent();
    granted = false;
  }
</script>

<!-- Gleicher Aufbau wie die h4-Abschnitte aus Sanity (SanityHeading) -->
<div class="relative mt-10">
  <h5 class="text-md mt-2 font-semibold">Widerruf der Einwilligung zu Google Maps</h5>
</div>
<p>
  {#if granted}
    Ihre Einwilligung zum Laden von Google Maps ist derzeit in Ihrem Browser gespeichert. Sie können sie hier mit Wirkung für die Zukunft
    <button type="button" class="text-red duration-200 hover:underline cursor-pointer" on:click={revoke}>widerrufen</button>.
  {:else}
    In Ihrem Browser ist derzeit keine Einwilligung zum Laden von Google Maps gespeichert.
  {/if}
</p>
