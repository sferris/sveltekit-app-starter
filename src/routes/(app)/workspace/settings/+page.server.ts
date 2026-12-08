import { fail, redirect } from '@sveltejs/kit';
import {
  hasPermission,
  requirePermission,
  requireUser,
} from '$lib/server/authorization';
import { parseInternalNote } from '$lib/server/workspace-input';
import { readWorkspace, writeInternalNote } from '$lib/server/workspace';
import type { Actions, PageServerLoad } from './$types';

const page = 'page:workspace.settings';
const settings = 'workspace.settings';
const note = 'field:workspace.settings.internal_note';

export const load: PageServerLoad = async ({ locals }) => {
  const user = requireUser(locals.user);
  await requirePermission(user, page, 'view');
  const [canReadNote, canWriteNote, canUpdate] = await Promise.all([
    hasPermission(user, note, 'read'),
    hasPermission(user, note, 'write'),
    hasPermission(user, settings, 'update'),
  ]);
  return {
    workspace: await readWorkspace(canReadNote),
    canEditNote: canReadNote && canWriteNote && canUpdate,
  };
};

export const actions: Actions = {
  default: async ({ locals, request }) => {
    const user = requireUser(locals.user);
    await requirePermission(user, page, 'view');
    await requirePermission(user, settings, 'update');
    await requirePermission(user, note, 'read');
    await requirePermission(user, note, 'write');

    const internalNote = parseInternalNote(await request.formData());
    if (internalNote === null)
      return fail(400, { message: 'Submit one note of up to 500 characters.' });
    await writeInternalNote(internalNote);
    redirect(303, '/workspace/settings');
  },
};
