import { describe, it, expect, vi, afterEach } from 'vitest';
import mongoose from 'mongoose';
import { usersCollection, groupsCollection, assistantsCollection } from '../../db/sharedCollections';

afterEach(() => vi.restoreAllMocks());

describe('shared collections', () => {
  it("reads each from the owner's collection on the live connection", () => {
    const collection = vi.spyOn(mongoose.connection, 'collection').mockImplementation(function (name: string) {
      return { name } as unknown as mongoose.Collection;
    });

    expect([usersCollection(), groupsCollection(), assistantsCollection()]).toHaveLength(3);
    expect(collection.mock.calls.map(([name]) => name)).toEqual(['users', 'groups', 'chatassistants']);
  });
});
