import type { OwnerRef } from '@visin/frontend-core';
import type { CreatePaperInput, Paper } from '../types/paper';
import { paperService } from './paperService';
import { errorMessage } from '@visin/frontend-core';

export interface PaperSave {
  fields: Omit<CreatePaperInput, 'owner'>;
  /** The paper to change; none adds one. */
  savedId: string | null;
  /** Who owns a paper being added. */
  owner: OwnerRef;
  pdfFile: File | null;
  wasPublic: boolean;
  /** Only an owner may change who sees a paper; set, the update leaves it as it is. */
  keepVisibility: boolean;
}

interface Steps {
  onCreated: (id: string) => void;
  /** The file is stored: a second save, after a later step failed, does not send it again. */
  onPdfStored: () => void;
}

const reason = (error: unknown) => errorMessage(error, 'try again');

/** Adds or changes a paper, uploading its PDF when one was chosen. */
export async function savePaper(
  { fields, savedId, owner, pdfFile, wasPublic, keepVisibility }: PaperSave,
  { onCreated, onPdfStored }: Steps
): Promise<Paper> {
  // A public paper needs a way to it, and an uploaded file only counts once it is stored: so the paper is saved
  // private first and made public after the upload, when the file is all it has.
  const deferPublic =
    pdfFile !== null && fields.visibility === 'public' && !wasPublic && !fields.arxivId && !fields.doi && !fields.url;
  let paper: Paper;
  if (savedId) {
    // `null` clears a field the person emptied; what the update leaves out it leaves alone.
    paper = await paperService.update(savedId, {
      ...fields,
      abstract: fields.abstract ?? null,
      venue: fields.venue ?? null,
      year: fields.year ?? null,
      arxivId: fields.arxivId ?? null,
      doi: fields.doi ?? null,
      url: fields.url ?? null,
      pdfUrl: fields.pdfUrl ?? null,
      visibility: keepVisibility ? undefined : deferPublic ? 'private' : fields.visibility
    });
  } else {
    paper = await paperService.create({ ...fields, visibility: deferPublic ? 'private' : fields.visibility, owner });
    onCreated(paper.id);
  }
  if (!pdfFile) return paper;
  try {
    await paperService.uploadPdf(paper.id, pdfFile);
  } catch (error) {
    throw new Error(`The paper was saved, but its PDF was not uploaded: ${reason(error)}`);
  }
  onPdfStored();
  if (!deferPublic) return paper;
  try {
    return await paperService.update(paper.id, { visibility: 'public' });
  } catch (error) {
    throw new Error(
      `The paper and its PDF were saved as a private draft, but it could not be made public: ${reason(error)}`
    );
  }
}
