import { z } from '@visin/backend-core';
import { entityId } from './screenContext';

const reference = z.discriminatedUnion('place', [
  z.strictObject({ place: z.literal('training'), id: entityId }),
  z.strictObject({ place: z.literal('project'), id: entityId }),
  z.strictObject({ place: z.literal('dataset'), id: entityId })
]);
/**
 * The runs, projects and datasets a read in this answer showed the asker may see. Only the MCP contract's
 * `structuredContent.navigation` names them; ids in text and recursively discovered fields never do. The page
 * beside the chat is named to the model only once its ids are here.
 */
export class VerifiedReferences {
  private readonly references = new Set<string>();
  accept(result: Record<string, unknown>) {
    if (result.isError) return;
    const envelope = z.object({ navigation: z.array(z.unknown()).max(400) }).safeParse(result.structuredContent);
    if (!envelope.success) return;
    for (const value of envelope.data.navigation) {
      const parsed = reference.safeParse(value);
      if (parsed.success) this.references.add(`${parsed.data.place}:${parsed.data.id}`);
    }
  }
  has(place: 'training' | 'project' | 'dataset', id: string) {
    return this.references.has(`${place}:${id}`);
  }
}
