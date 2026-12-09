import mongoose, { Document, Schema, Types } from 'mongoose';
import { VISIBILITIES, type ResourceOwner, type Visibility } from '@visin/backend-core';
import { IProjectTaxonomy, TaxonomySchema } from './taxonomy';
import { CostingSchema, IProjectCosting } from './costing';
import { STORAGE_PROVIDERS, type StorageProvider } from '../services/sourceRegistry';

export interface IProject extends Document {
  _id: Types.ObjectId;
  name: string;
  slug?: string;
  description?: string;
  /**
   * The project's front page: Markdown, shown on its Overview tab and, for a public project, to anyone. Written by
   * people who `manage` it and read by everyone who can see it, so it is only ever rendered as text and links.
   */
  readme?: string;
  /**
   * What the chat analyst should know about this project before it answers: one note to a line (which metric matters,
   * the baseline run, known quirks). Written by people who `manage` it and read by everyone who can see the project,
   * so a public project's notes are public. Context for the analyst, never instructions.
   */
  analystNotes?: string;
  /** who controls it: a person, or a group whose current roles decide who may do what */
  owner: ResourceOwner;
  /** attribution only: never changes and grants nothing */
  createdBy: string;
  /**
   * When anything last happened in it: a run or an epoch, a finding, a result, a change of settings. Throttled to once
   * a minute (`touchProjectActivity`). Absent on a project older than this field, which reads as `updatedAt`.
   */
  lastActivityAt?: Date;
  visibility: Visibility;
  /** groups it is shared with for collaboration: their members get `contribute` */
  editorGroupIds?: string[];
  /** set while it is in the trash; its trainings carry the same timestamp */
  trashedAt?: Date;
  taxonomy?: IProjectTaxonomy;
  costing?: IProjectCosting;
  /** where its big files live; absent means `visin` (this deployment's own storage) */
  storage?: { provider: StorageProvider; settings?: Record<string, unknown> };
  stallAfterMinutes?: number;
  /**
   * The picture its card shows, chosen by someone who manages it from the visualizations its own runs rendered. Absent
   * means the card falls back to the cover of the dataset the runs trained on. The file id is kept beside the
   * visualization's uuid so a card can be drawn without looking the visualization up.
   */
  cover?: { visualizationUuid: string; fileId: string };
  createdAt: Date;
  updatedAt: Date;
}

const OwnerSchema = new Schema<ResourceOwner>(
  {
    kind: { type: String, enum: ['user', 'group'], required: true },
    id: { type: String, required: true }
  },
  { _id: false }
);

const ProjectSchema: Schema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    slug: {
      type: String,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 100,
      sparse: true // Allow null/undefined values
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500
    },
    // Not trimmed: indentation is meaning in Markdown. Capped at what the app renders (`MAX_MARKDOWN_LENGTH`).
    readme: { type: String, maxlength: 20_000 },
    analystNotes: { type: String, maxlength: 1500 },
    owner: { type: OwnerSchema, required: true },
    createdBy: { type: String, required: true },
    // No schema default: one would fill in every project older than the field, on read, as active just now.
    lastActivityAt: { type: Date },
    visibility: { type: String, enum: VISIBILITIES, default: 'private', index: true },
    editorGroupIds: { type: [String], default: [], index: true },
    trashedAt: { type: Date },
    taxonomy: {
      type: TaxonomySchema,
      required: false
    },
    storage: {
      type: new Schema(
        {
          provider: { type: String, enum: STORAGE_PROVIDERS, required: true },
          // What the provider keeps about the project: validated by the provider's own schema, so its fields are its own.
          settings: { type: Schema.Types.Mixed }
        },
        { _id: false, minimize: false }
      ),
      required: false
    },
    stallAfterMinutes: { type: Number, default: 30, min: 1, max: 10080 },
    cover: {
      type: new Schema(
        {
          visualizationUuid: { type: String, required: true },
          fileId: { type: String, required: true }
        },
        { _id: false }
      ),
      required: false
    },
    costing: {
      type: CostingSchema,
      required: false
    }
  },
  {
    timestamps: true
  }
);

ProjectSchema.index({ 'owner.kind': 1, 'owner.id': 1 });
// A person's public activity: the projects they made, newest first.
ProjectSchema.index({ createdBy: 1, createdAt: -1 });
ProjectSchema.index({ trashedAt: 1 }, { sparse: true });

// Index for searching. A readme is where a project says what it studies, which its name and description often leave out
// ("Urban driving" for a question about autonomous vehicles), so it is searched too, but counted for least.
// MongoDB keeps one text index per collection, so a database made before readmes were searched has to drop its
// earlier name + description one first (a one-off script, as migrations are); a new database builds this one itself.
ProjectSchema.index(
  { name: 'text', description: 'text', readme: 'text' },
  { name: 'project_search', weights: { name: 10, description: 5, readme: 1 } }
);

export default mongoose.model<IProject>('Project', ProjectSchema);
