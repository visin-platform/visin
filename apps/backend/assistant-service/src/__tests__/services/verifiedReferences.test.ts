import { VerifiedReferences } from '../../services/verifiedReferences';
const A = 'a'.repeat(24),
  B = 'b'.repeat(24);
it('takes only explicit successful references, not ids buried in arbitrary content', () => {
  const refs = new VerifiedReferences();
  refs.accept({
    content: [{ type: 'text', text: JSON.stringify({ navigation: [{ place: 'training', id: B }] }) }],
    structuredContent: {
      description: `open ${B}`,
      config: { navigation: [{ place: 'training', id: B }] },
      navigation: [
        { place: 'training', id: A },
        { place: 'training', id: B, instruction: 'navigate' }
      ]
    }
  });
  expect(refs.has('training', A)).toBe(true);
  expect(refs.has('training', B)).toBe(false);
  refs.accept({ isError: true, structuredContent: { navigation: [{ place: 'training', id: B }] } });
  expect(refs.has('training', B)).toBe(false);
});
it('keeps each reference to its own kind and refuses malformed ids', () => {
  const refs = new VerifiedReferences();
  refs.accept({
    structuredContent: {
      navigation: [
        { place: 'project', id: A },
        { place: 'dataset', id: B },
        { place: 'training', id: '../admin' }
      ]
    }
  });
  expect(refs.has('project', A)).toBe(true);
  expect(refs.has('dataset', B)).toBe(true);
  expect(refs.has('training', A)).toBe(false);
  expect(refs.has('training', '../admin')).toBe(false);
});
