import { handler, routeParam, callerOf } from '@visin/backend-core';
import * as service from '../services/discoveryService';

export const getCapabilities = handler({}, ({ req }) => service.getCapabilities(req.user!.id));

export const listGroups = handler({}, ({ req }) => service.listGroups(req.user!.id));

export const listProjects = handler({}, ({ req }) => service.listProjects(callerOf(req)));

export const listContacts = handler({}, ({ req }) =>
  service.listContacts(callerOf(req), typeof req.query.groupId === 'string' ? req.query.groupId : undefined)
);

export const getPerson = handler({}, ({ req }) => service.getPerson(routeParam(req, 'handle')));
