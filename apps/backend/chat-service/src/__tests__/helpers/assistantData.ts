import mongoose from 'mongoose';
import { AssistantRun } from '../../models/AssistantRun';

/**
 * The runs the assistants keep, writable, for a test to put in them what the assistant service would have. Chat only
 * reads them (models/AssistantRun) and decides who sees what of them.
 */
export const assistantRuns = mongoose.model('TestAssistantRun', AssistantRun.schema, 'chatassistantruns');
