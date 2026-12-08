import type { Principal } from '$lib/server/auth/session';

declare global {
  namespace App {
    interface Locals {
      user: Principal | null;
    }
  }
}

export {};
