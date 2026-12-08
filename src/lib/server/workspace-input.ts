export function parseInternalNote(data: FormData): string | null {
  const fields = [...data.keys()];
  if (fields.length !== 1 || fields[0] !== 'internalNote') return null;
  const value = data.get('internalNote');
  if (
    typeof value !== 'string' ||
    value.includes('\0') ||
    Array.from(value).length > 500
  )
    return null;
  return value;
}
