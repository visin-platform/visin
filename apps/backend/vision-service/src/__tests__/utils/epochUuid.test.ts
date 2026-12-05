import { epochUuidFor } from '../../utils/epochUuid';

// Computed with Python's uuid5, as visin-py's `epoch_uuid_for` does.
it.each([
  [0, 'edd5e684-100a-576e-a0b4-003c2eaae5f8'],
  [3, '4a9847dd-bd0b-5bd1-86ce-e282e254f951'],
  [3.0, '4a9847dd-bd0b-5bd1-86ce-e282e254f951'],
  [2.5, '54525d3e-45b4-580c-83a7-6a836b1fc2ac'],
  [1_000_000, '02c00ba9-55c9-5e3a-9089-063d6ac151a1']
])('gives epoch %s the id visin-py gives it', (epoch, expected) => {
  expect(epochUuidFor('abc-123', epoch)).toBe(expected);
});
