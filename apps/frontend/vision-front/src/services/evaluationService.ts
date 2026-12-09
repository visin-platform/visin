import { unwrap } from '@visin/frontend-core';
import { visionApi } from '../config/visionApi';
import type { ApiResponse } from '../types';
import type {
  RecordedLeaderboardPage,
  RecordedLeaderboardQuery,
  Evaluation,
  EvaluationPage,
  EvaluationQuery,
  JudgePair,
  JudgeDisagreementPage,
  JudgeDisagreementQuery,
  Leaderboard,
  LeaderboardPageQuery,
  PublicLeaderboardListPage,
  PromoteRequest,
  PublicEvaluation,
  PublicLeaderboard,
  PublicLeaderboardListItem,
  Suite,
  SubmissionPolicy,
  SuitePage,
  SuiteSubmissions
} from '../types/evaluation';

export const evaluationService = {
  async leaderboard(params: RecordedLeaderboardQuery): Promise<RecordedLeaderboardPage> {
    return unwrap(
      await visionApi.get<ApiResponse<RecordedLeaderboardPage>>('/evaluations/leaderboard', { params: { ...params } })
    );
  },

  /** Managers and their automated jobs use the same verification action. */
  async verify(
    id: string,
    verified: boolean
  ): Promise<{ verified: boolean; verifiedAt?: string; verifiedBy?: string }> {
    return unwrap(
      await visionApi.post<ApiResponse<{ verified: boolean; verifiedAt?: string; verifiedBy?: string }>>(
        `/evaluations/${id}/verification`,
        { verified }
      )
    );
  },

  async list(params: EvaluationQuery): Promise<EvaluationPage> {
    return unwrap(await visionApi.get<ApiResponse<EvaluationPage>>('/evaluations', { params: { ...params } }));
  },

  async get(id: string): Promise<Evaluation> {
    return unwrap(await visionApi.get<ApiResponse<Evaluation>>(`/evaluations/${id}`));
  },

  /** The human reference a sample evaluation is measured against; rejects (404) where the suite has none. */
  async reference(id: string): Promise<Evaluation> {
    return unwrap(await visionApi.get<ApiResponse<Evaluation>>(`/evaluations/${encodeURIComponent(id)}/reference`));
  },

  async compareJudges(a: string, b: string): Promise<JudgePair> {
    return unwrap(
      await visionApi.get<ApiResponse<JudgePair>>(
        `/evaluations/${encodeURIComponent(a)}/compare/${encodeURIComponent(b)}`
      )
    );
  },

  async judgeDisagreements(a: string, b: string, params: JudgeDisagreementQuery): Promise<JudgeDisagreementPage> {
    return unwrap(
      await visionApi.get<ApiResponse<JudgeDisagreementPage>>(
        `/evaluations/${encodeURIComponent(a)}/disagreements/${encodeURIComponent(b)}`,
        { params: { ...params } }
      )
    );
  },

  async trash(id: string): Promise<Evaluation> {
    return unwrap(await visionApi.delete<ApiResponse<Evaluation>>(`/evaluations/${id}`));
  },

  async restore(id: string): Promise<Evaluation> {
    return unwrap(await visionApi.post<ApiResponse<Evaluation>>(`/evaluations/${id}/restore`));
  },

  /** Put a ranked result on its suite's public leaderboard. Needs manage on the project. */
  async publish(id: string): Promise<Evaluation> {
    return unwrap(await visionApi.post<ApiResponse<Evaluation>>(`/evaluations/${id}/publish`));
  },

  async withdraw(id: string): Promise<Evaluation> {
    return unwrap(await visionApi.post<ApiResponse<Evaluation>>(`/evaluations/${id}/withdraw`));
  },

  /** A manager of a suite shows another project's pending submission. */
  async approve(id: string): Promise<void> {
    await visionApi.post(`/evaluations/${id}/approve`);
  },

  /** A manager of a suite takes a published result off its leaderboard, with a reason. */
  async hide(id: string, reason: string): Promise<void> {
    await visionApi.post(`/evaluations/${id}/hide`, { reason });
  },

  async unhide(id: string): Promise<void> {
    await visionApi.post(`/evaluations/${id}/unhide`);
  },

  /** Copy a legacy test result into an evaluation so it can be ranked. */
  async promote(body: PromoteRequest): Promise<Evaluation> {
    return unwrap(await visionApi.post<ApiResponse<Evaluation>>('/evaluations/promote', body));
  }
};

export const suiteService = {
  async list(
    params: { slug?: string; projectId?: string; includeArchived?: boolean; page?: number; limit?: number } = {}
  ): Promise<SuitePage> {
    return unwrap(
      await visionApi.get<ApiResponse<SuitePage>>('/suites', {
        params: { ...params, includeArchived: params.includeArchived ? 'true' : undefined }
      })
    );
  },

  async get(slug: string, version: string): Promise<Suite> {
    return unwrap(await visionApi.get<ApiResponse<Suite>>(`/suites/${slug}/${version}`));
  },

  async update(
    slug: string,
    version: string,
    body: { submissions?: SubmissionPolicy; archived?: boolean; visibility?: 'private' | 'public' }
  ): Promise<Suite> {
    return unwrap(await visionApi.patch<ApiResponse<Suite>>(`/suites/${slug}/${version}`, body));
  },

  /** What waits for approval on a suite and what was hidden from it; only a manager of the suite's project may ask. */
  async submissions(slug: string, version: string): Promise<SuiteSubmissions> {
    return unwrap(await visionApi.get<ApiResponse<SuiteSubmissions>>(`/suites/${slug}/${version}/submissions`));
  },

  async leaderboard(slug: string, version: string, params?: LeaderboardPageQuery): Promise<Leaderboard> {
    return unwrap(
      await visionApi.get<ApiResponse<Leaderboard>>(
        `/suites/${slug}/${version}/leaderboard`,
        ...(params ? [{ params: { ...params } }] : [])
      )
    );
  }
};

/** The anonymous rankings: the same answer whoever asks, and never cached. */
export const publicLeaderboardService = {
  async listPage(params: LeaderboardPageQuery): Promise<PublicLeaderboardListPage> {
    return unwrap(
      await visionApi.get<ApiResponse<PublicLeaderboardListPage>>('/public/leaderboards', { params: { ...params } })
    );
  },

  async list(): Promise<PublicLeaderboardListItem[]> {
    return unwrap(
      await visionApi.get<ApiResponse<{ leaderboards: PublicLeaderboardListItem[] }>>('/public/leaderboards')
    ).leaderboards;
  },

  async get(slug: string, version: string, params?: LeaderboardPageQuery): Promise<PublicLeaderboard> {
    return unwrap(
      await visionApi.get<ApiResponse<PublicLeaderboard>>(
        `/public/leaderboards/${slug}/${version}`,
        ...(params ? [{ params: { ...params } }] : [])
      )
    );
  },

  async evaluation(id: string): Promise<PublicEvaluation> {
    return unwrap(await visionApi.get<ApiResponse<PublicEvaluation>>(`/public/evaluations/${id}`));
  }
};
