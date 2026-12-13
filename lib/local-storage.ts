import { emptyWorkspace, workspaceSchema, type Workspace } from './domain';
export const LOCAL_KEY = 'fitmind_workspace_v2';
export type Snapshot = { data: Workspace; revision: number };
export function readLocal(storage: Pick<Storage, 'getItem'>): Snapshot {
  const raw = storage.getItem(LOCAL_KEY);
  if (!raw) return { data: emptyWorkspace(), revision: 0 };
  const saved: unknown = JSON.parse(raw);
  if (
    !saved ||
    typeof saved !== 'object' ||
    !('data' in saved) ||
    !('revision' in saved) ||
    !Number.isSafeInteger(saved.revision) ||
    Number(saved.revision) < 0
  ) {
    throw new Error(
      'Local data could not be read. Export a recovery file below before clearing browser storage.',
    );
  }
  return { data: workspaceSchema.parse(saved.data), revision: Number(saved.revision) };
}
export function writeLocal(
  storage: Pick<Storage, 'getItem' | 'setItem'>,
  data: Workspace,
  revision: number,
): Snapshot {
  const current = readLocal(storage);
  if (current.revision !== revision)
    throw new Error('Another tab saved newer data. Reload before saving.');
  const saved = { data: workspaceSchema.parse(data), revision: revision + 1 };
  storage.setItem(LOCAL_KEY, JSON.stringify(saved));
  return saved;
}
