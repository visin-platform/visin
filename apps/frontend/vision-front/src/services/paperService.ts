import { createApiClient, unwrap } from '@visin/frontend-core';
import { getGlobalConfig } from '../config/ConfigProvider';
import { visionApi, visionApiOrigin } from '../config/visionApi';
import type { ApiResponse } from '../types';
import type {
  CreatePaperInput,
  Paper,
  PaperCard,
  PaperDocumentState,
  PaperInput,
  PaperPage,
  PersonResult,
  PublicPapersQuery
} from '../types/paper';

const authApi = createApiClient({ baseUrl: () => `${getGlobalConfig().AUTH_PUBLIC_URL || ''}/auth` });

export const paperService = {
  /** The public catalogue: the same for everyone, drafts never in it. */
  async listPublic(query: PublicPapersQuery = {}): Promise<PaperPage> {
    return unwrap(await visionApi.get<ApiResponse<PaperPage>>('/public/papers', { params: { ...query } }));
  },

  /** The caller's own papers, drafts included, or their trash. */
  async listMine(scope: 'mine' | 'trash' = 'mine'): Promise<PaperCard[]> {
    return unwrap(await visionApi.get<ApiResponse<PaperCard[]>>('/papers', { params: { scope } }));
  },

  async get(id: string): Promise<Paper> {
    return unwrap(await visionApi.get<ApiResponse<Paper>>(`/papers/${encodeURIComponent(id)}`));
  },

  /** Whether the PDF behind the paper's address has been read, so it can be shown and searched. */
  async document(id: string): Promise<PaperDocumentState> {
    return unwrap(await visionApi.get<ApiResponse<PaperDocumentState>>(`/papers/${encodeURIComponent(id)}/document`));
  },

  /** The stored copy of the paper's PDF, fetched with the session so a draft stays the owner's. */
  async pdf(id: string): Promise<Blob> {
    const { blob } = await visionApi.download(`/papers/${encodeURIComponent(id)}/pdf`);
    return blob.type === 'application/pdf' ? blob : new Blob([blob], { type: 'application/pdf' });
  },

  /** Asks for the PDF to be read again, after its address was corrected or the file replaced. */
  async refreshDocument(id: string): Promise<PaperDocumentState> {
    return unwrap(
      await visionApi.post<ApiResponse<PaperDocumentState>>(`/papers/${encodeURIComponent(id)}/document/refresh`)
    );
  },

  /** The owner's own PDF file, kept as the paper's PDF in place of an address. */
  async uploadPdf(id: string, file: File): Promise<PaperDocumentState> {
    return unwrap(
      await visionApi.putFile<ApiResponse<PaperDocumentState>>(
        `/papers/${encodeURIComponent(id)}/pdf`,
        file,
        'application/pdf'
      )
    );
  },

  /** Takes the uploaded file away; the paper goes back to its PDF address, if it has one. */
  async removeUploadedPdf(id: string): Promise<void> {
    await visionApi.delete(`/papers/${encodeURIComponent(id)}/pdf`);
  },

  async create(body: CreatePaperInput): Promise<Paper> {
    return unwrap(await visionApi.post<ApiResponse<Paper>>('/papers', body));
  },

  async update(id: string, body: Partial<PaperInput>): Promise<Paper> {
    return unwrap(await visionApi.put<ApiResponse<Paper>>(`/papers/${encodeURIComponent(id)}`, body));
  },

  /** Into the trash, where its owner can restore it for 30 days. */
  async trash(id: string): Promise<void> {
    await visionApi.delete(`/papers/${encodeURIComponent(id)}`);
  },

  async restore(id: string): Promise<Paper> {
    return unwrap(await visionApi.post<ApiResponse<Paper>>(`/papers/${encodeURIComponent(id)}/restore`));
  },

  /** Public papers that name the caller as an author and wait for their answer. */
  async authorshipRequests(): Promise<PaperCard[]> {
    return unwrap(await visionApi.get<ApiResponse<PaperCard[]>>('/papers/authorship-requests'));
  },

  /** `true` confirms the link between an author name and the caller's account; `false` removes it. */
  async answerAuthorship(id: string, linked: boolean): Promise<void> {
    await visionApi.put(`/papers/${encodeURIComponent(id)}/authorship`, { linked });
  },

  /** People with a public page whose handle or name starts with `query`, to link an author name to. */
  async searchPeople(query: string, limit = 8): Promise<PersonResult[]> {
    const params = new URLSearchParams({ q: query, limit: String(limit) });
    const body = await authApi.get<{ data: PersonResult[] }>(`/users?${params}`, { skipAuthRedirect: true });
    return body.data;
  },

  /** The preview page a link to a public paper unfurls from: what the Share button copies. */
  shareUrl(id: string): string {
    return `${visionApiOrigin().replace(/\/$/, '')}/api/public/share/papers/${encodeURIComponent(id)}`;
  }
};
