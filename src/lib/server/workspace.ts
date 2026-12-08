import { db } from '$lib/server/db';

export async function readWorkspace(includeInternalNote: boolean) {
  const {
    rows: [workspace],
  } = await db().query<{ title: string; internal_note?: string }>(
    includeInternalNote
      ? 'SELECT title, internal_note FROM workspace_settings WHERE singleton'
      : 'SELECT title FROM workspace_settings WHERE singleton',
  );
  if (!workspace) throw new Error('Workspace settings are missing');
  return { title: workspace.title, internalNote: workspace.internal_note };
}

export async function writeInternalNote(note: string) {
  const result = await db().query(
    'UPDATE workspace_settings SET internal_note = $1 WHERE singleton',
    [note],
  );
  if (result.rowCount !== 1) throw new Error('Workspace settings are missing');
}
