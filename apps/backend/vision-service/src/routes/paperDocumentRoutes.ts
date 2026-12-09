import express from 'express';
import {
  getPaperForAssistant,
  listPapersForAssistant,
  readPaper,
  searchPaper
} from '../controllers/paperDocumentController';
import { optionalAuth } from '@visin/backend-core';

const router = express.Router();

// Read-only, for an assistant acting for a person (an API key with `vision:read`). It reads a paper exactly as that
// person could, and nothing here changes one: papers stay people's to curate, through the routes no key reaches.
router.get('/', optionalAuth, listPapersForAssistant);
router.get('/:id', optionalAuth, getPaperForAssistant);
router.get('/:id/search', optionalAuth, searchPaper);
router.get('/:id/pages', optionalAuth, readPaper);

export default router;
