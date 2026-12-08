<script lang="ts">
  import { ArrowRight, PanelsTopLeft } from '@lucide/svelte';
  import { Button } from '$lib/components/ui/button';
  import type { PageProps } from './$types';

  let { data, form }: PageProps = $props();
</script>

<svelte:head>
  <title>Workspace</title>
</svelte:head>

<main class="mx-auto grid min-h-svh max-w-lg place-items-center px-6 py-12">
  <section class="w-full rounded-xl border border-border bg-card p-8 shadow-sm">
    <PanelsTopLeft class="mb-6 size-7 text-primary" aria-hidden="true" />
    <h1 class="text-3xl font-semibold tracking-tight">Workspace</h1>
    <div class="mt-5">
      {#if data.signedIn}
        <a
          class="inline-flex items-center gap-2 font-medium text-primary underline"
          href="/workspace/settings"
        >
          Open settings <ArrowRight class="size-4" aria-hidden="true" />
        </a>
        <form method="POST" action="?/signOut" class="mt-4">
          <Button type="submit">Sign out</Button>
        </form>
      {:else if data.signInConfigured}
        <form method="POST" action="?/signIn">
          <Button type="submit"
            >Sign in <ArrowRight class="size-4" aria-hidden="true" /></Button
          >
        </form>
      {:else}
        <p class="text-sm text-muted-foreground">
          Configure a database and an identity provider to enable sign-in.
        </p>
      {/if}
      {#if form?.message}
        <p class="mt-3 text-sm text-destructive" role="alert">{form.message}</p>
      {/if}
    </div>
  </section>
</main>
