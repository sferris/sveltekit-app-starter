<script lang="ts">
  import { Button } from '$lib/components/ui/button';
  import type { PageProps } from './$types';

  let { data, form }: PageProps = $props();
</script>

<svelte:head>
  <title>Workspace settings</title>
</svelte:head>

<h1 class="text-2xl font-semibold tracking-tight">Workspace settings</h1>
<section class="mt-6 max-w-xl rounded-xl border border-border bg-card p-6">
  <h2 class="text-lg font-medium">{data.workspace.title}</h2>
  {#if data.canEditNote}
    <form method="POST" class="mt-4 space-y-3">
      <label for="internal-note" class="block text-sm font-medium"
        >Internal note</label
      >
      <textarea
        id="internal-note"
        name="internalNote"
        rows="4"
        aria-describedby="note-limit"
        class="w-full rounded-md border border-input bg-background p-2 focus-visible:outline-ring"
        >{data.workspace.internalNote}</textarea
      >
      <p id="note-limit" class="text-sm text-muted-foreground">
        Up to 500 characters.
      </p>
      {#if form?.message}
        <p class="text-sm text-destructive" role="alert">{form.message}</p>
      {/if}
      <Button type="submit">Save note</Button>
    </form>
  {:else if data.workspace.internalNote !== undefined}
    <h3 class="mt-4 text-sm font-medium">Internal note</h3>
    <p class="mt-1 whitespace-pre-wrap break-words">
      {data.workspace.internalNote || 'No note has been added.'}
    </p>
  {/if}
</section>
