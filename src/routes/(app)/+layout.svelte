<script lang="ts">
  import { Button } from '$lib/components/ui/button';

  let { children } = $props();
</script>

<header class="border-b border-border bg-card">
  <nav
    aria-label="Primary"
    class="mx-auto flex max-w-4xl items-center justify-between px-6 py-4"
  >
    <a href="/" class="font-semibold text-primary">Workspace</a>
    <form method="POST" action="/?/signOut">
      <Button type="submit">Sign out</Button>
    </form>
  </nav>
</header>
<main class="mx-auto max-w-4xl px-6 py-10">
  {@render children()}
</main>
