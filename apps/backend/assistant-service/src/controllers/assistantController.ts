import { created, handler, paramId } from '@visin/backend-core';
import { getAssistantProfile, saveAssistantProfile } from '../services/assistantProfiles';
import * as service from '../services/assistantService';
import { myAllowance } from '../services/allowance';
import { assistantCapabilities } from '../services/capabilities';
import { assistantInput, profileInput } from '../validation/assistantSchemas';

export const listAssistants = handler({}, ({ req }) => service.listAssistants(req.user!.id));

export const createAssistant = handler({ body: assistantInput }, async ({ body, req }) =>
  created(service.assistantView(await service.createAssistant(req.user!.id, body), req.user!.id))
);

export const updateAssistant = handler({ body: assistantInput }, async ({ body, req }) =>
  service.assistantView(await service.updateAssistant(req.user!.id, paramId(req), body), req.user!.id)
);

export const deleteAssistant = handler({}, ({ req }) => service.deleteAssistant(req.user!.id, paramId(req)));

export const listPublicAssistants = handler({}, () => service.listPublicAssistants());

export const readProfile = handler({}, ({ req }) => getAssistantProfile(req.user!.id, paramId(req)));

export const saveProfile = handler({ body: profileInput }, ({ body, req }) =>
  saveAssistantProfile(req.user!.id, paramId(req), body)
);

/** Resolve the same effective assistant used by conversation creation, including the platform fallback. */
export const getDefaultAssistant = handler({}, async ({ req }) => {
  const assistant = await service.defaultAssistantFor(req.user!.id);
  return assistant ? { _id: assistant.id, name: assistant.name } : null;
});

export const getMyAllowance = handler({}, ({ req }) => myAllowance(req.user!.id));

/** Whether Vivi can answer, with what, and whether this person can set it up. Chat adds its own part to the page's. */
export const getCapabilities = handler({}, ({ req }) => assistantCapabilities(req.user!.id));
