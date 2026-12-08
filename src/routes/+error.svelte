<script lang="ts">
  import { page } from '$app/state';
</script>

<main class="mx-auto max-w-lg px-6 py-16">
  <h1 class="text-2xl font-semibold">Request error ({page.status})</h1>
  <p class="mt-3">{page.error?.message}</p>
  <a href="/" class="mt-5 inline-block text-primary underline">Return home</a>
</main>
