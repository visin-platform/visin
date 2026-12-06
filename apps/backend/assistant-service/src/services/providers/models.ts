import { type ModelTier, type ProviderId, type ProviderModel } from './types';

/**
 * How each provider's families map to the plain choices. Lists come newest first, so the first match of each
 * kind is the current one. Dated snapshots and previews never stand for a kind: they are pinned or unfinished.
 */
const TIERS: Record<ProviderId, { tier: ModelTier; match: RegExp }[]> = {
  anthropic: [
    { tier: 'best', match: /opus/ },
    { tier: 'balanced', match: /sonnet/ },
    { tier: 'fast', match: /haiku/ }
  ],
  openai: [
    // The flagship (gpt-5.1, gpt-4o), and its small sibling; reasoning (o-series) models stay in the full list.
    { tier: 'best', match: /^gpt-[\d.]+o?$/ },
    { tier: 'fast', match: /^gpt-[\d.]+o?-mini$/ }
  ]
};
const PINNED = /-\d{4}-?\d{2}-?\d{2}$|-\d{8}$|preview/;
/** What a newcomer should start with: balanced where a provider has it, else its best. */
const RECOMMENDED_ORDER: ModelTier[] = ['balanced', 'best', 'fast'];

/** The list with the model standing for each kind marked, and which of them to start with. */
export function withTiers(
  provider: ProviderId,
  list: ProviderModel[]
): { models: ProviderModel[]; recommended: string | null } {
  const chosen = new Map<ModelTier, string>();
  for (const { tier, match } of TIERS[provider]) {
    const model = list.find((candidate) => match.test(candidate.id) && !PINNED.test(candidate.id));
    if (model) chosen.set(tier, model.id);
  }
  const tierOf = new Map([...chosen].map(([tier, id]) => [id, tier] as const));
  const recommendedTier = RECOMMENDED_ORDER.find((tier) => chosen.has(tier));
  return {
    models: list.map((model) => {
      const tier = tierOf.get(model.id);
      return tier ? { ...model, tier } : { id: model.id, name: model.name };
    }),
    recommended: recommendedTier ? chosen.get(recommendedTier)! : null
  };
}
