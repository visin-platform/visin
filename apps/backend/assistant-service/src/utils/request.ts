import { type Request } from 'express';

export const actorName = (req: Request): string => req.user!.name || req.user!.email?.split('@')[0] || 'You';
