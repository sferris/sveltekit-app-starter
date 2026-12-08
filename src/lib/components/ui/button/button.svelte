<script lang="ts">
  import type { HTMLButtonAttributes } from 'svelte/elements';
  import { cn } from '$lib/utils';

  let {
    children,
    class: className,
    type = 'button',
    ...props
  }: HTMLButtonAttributes = $props();
</script>

<button
  {type}
  class={cn(
    'inline-flex h-9 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50',
    className,
  )}
  {...props}
>
  {@render children?.()}
</button>
