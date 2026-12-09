import { handler, routeParam } from '@visin/backend-core';
import type { Request, Response } from 'express';
import * as service from '../services/botPictureService';

export const uploadBotPicture = handler({}, ({ req }) =>
  // oxlint-disable-next-line visin/no-unchecked-body -- the raw image, checked by its bytes in the service
  service.uploadBotPicture(req.user!.id, routeParam(req, 'userId'), req.body)
);

export const removeBotPicture = handler({}, async ({ req }) => {
  await service.removeBotPicture(req.user!.id, routeParam(req, 'userId'));
  return {};
});

export async function getBotPicture(req: Request, res: Response): Promise<void> {
  const avatar = await service.getBotPicture(req.user!.id, routeParam(req, 'userId'));
  res.set({
    'Content-Type': avatar.contentType,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; sandbox"
  });
  res.send(avatar.data);
}
