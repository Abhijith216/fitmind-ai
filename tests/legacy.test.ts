import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { SupabaseClient } from '@supabase/supabase-js';
import { readLegacy } from '../lib/legacy';

test('legacy import reads beyond the default 1,000 row page', async () => {
  const records = Array.from({ length: 1001 }, (_, index) => ({ id: String(index) }));
  const pages: number[] = [];
  const query = {
    select() {
      return this;
    },
    eq(column: string, id: string) {
      assert.equal(column, 'user_id');
      assert.equal(id, 'user-a');
      return this;
    },
    order(column: string) {
      assert.equal(column, 'id');
      return this;
    },
    async range(from: number, to: number) {
      pages.push(from);
      return { data: records.slice(from, to + 1), error: null };
    },
  };
  const db = { from: () => query } as unknown as SupabaseClient;
  const result = await readLegacy(db, 'food_entries', 'user-a');
  assert.equal(result.length, 1001);
  assert.deepEqual(pages, [0, 1000]);
});

test('legacy permission failures do not silently turn into empty workspaces', async () => {
  const query = {
    select() {
      return this;
    },
    eq() {
      return this;
    },
    order() {
      return this;
    },
    async range() {
      return { data: null, error: { code: '42501' } };
    },
  };
  const db = { from: () => query } as unknown as SupabaseClient;
  await assert.rejects(readLegacy(db, 'food_entries', 'user-a'), /could not be loaded safely/);
});
