import type { components } from './generated/visionApi';

type FindingSchema = components['schemas']['Finding'];

/** A run a finding draws on, named by vision-service so a card does not fetch each one. */
export type CitedTraining = NonNullable<FindingSchema['citedTrainings']>[number];

/** A written conclusion about a project or a run, as the API spec describes it. */
export type Finding = Omit<FindingSchema, 'citedTrainings'> & {
  /**
   * Optional although the API always sends it: this front and vision-service deploy independently, so a front that ships
   * first briefly talks to an API that does not. Treated as `[]`, the card falls back to counting `trainingIds`.
   */
  citedTrainings?: CitedTraining[];
};

export interface CreateFindingRequest {
  project: string;
  training?: string;
  title: string;
  body: string;
  recommendations?: string;
  trainingIds?: string[];
}

/** How the exported table picks the epoch each cited run is reported at. */
export interface ExportFindingOptions {
  selectBy?: string;
  direction?: 'max' | 'min';
}

export interface FindingExport {
  filename: string;
  tex: string;
}
