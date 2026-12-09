import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, screen, waitFor } from '@testing-library/react';

const service = vi.hoisted(() => ({ list: vi.fn() }));
vi.mock('../../services/modelService', () => ({ modelService: service }));
const layout = vi.hoisted(() => ({ compact: false }));
vi.mock('@visin/frontend-core', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@visin/frontend-core')>()),
  useCompactLayout: () => layout.compact
}));

import ModelRegistry from './ModelRegistry';
import { renderWithClient } from '../../test/renderWithClient';
import type { RegistryModel } from '../../types/modelRegistry';
import type { HubModelReference, StoredModelReference } from '../../types/training';

const COMMIT = '3f2a1c9d8e7b6a5f4e3d2c1b0a99887766554433';
const row = (id: string, overrides: Partial<RegistryModel> = {}, repo = 'acme/clft'): RegistryModel => ({
  model: { _id: id, provider: 'hf', kind: 'model', repo, revision: COMMIT, addedAt: '2026-03-01T00:00:00.000Z' },
  training: {
    _id: `t-${id}`,
    uuid: `u-${id}`,
    name: `Run ${id}`,
    status: 'completed',
    projectId: 'p1',
    dataset: { source: 'visin', id: 'd1', name: 'ZOD' },
    createdAt: '2026-03-01T00:00:00.000Z'
  },
  project: { _id: 'p1', name: 'Road', slug: 'road' },
  ...overrides
});
const PTH_SHA = 'a'.repeat(64);
/** A checkpoint this deployment keeps: the `.pth` unless `format` says otherwise, ready and licensed unless overridden. */
const stored = (
  id: string,
  overrides: Partial<StoredModelReference> = {},
  trainingOverrides: Partial<RegistryModel> = {}
): RegistryModel =>
  row(id, {
    model: {
      _id: id,
      provider: 'visin',
      kind: 'model',
      fileId: `models/t-1/${id}.pth`,
      filename: 'ISEAUTO_CLFT-epoch99.pth',
      format: 'pth',
      epoch: 99,
      size: 1_288_490_189,
      sha256: PTH_SHA,
      status: 'ready',
      license: { id: 'cc-by-4.0', name: 'CC BY 4.0' },
      credit: 'TalTech',
      modelInfo: { transforms: { resize: 384, image_mean: [0.485, 0.456, 0.406], image_std: [0.229, 0.224, 0.225] } },
      addedAt: '2026-03-01T00:00:00.000Z',
      ...overrides
    },
    training: { ...row(id).training, _id: 't-1' },
    ...trainingOverrides
  });
const page = (models: RegistryModel[], total = models.length) => ({
  models,
  pagination: { page: 1, limit: 30, total, pages: 1 }
});

describe('ModelRegistry', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    layout.compact = false;
  });

  it('lists each model with its pinned commit, run, project and dataset', async () => {
    service.list.mockResolvedValue(
      page([row('1', { model: { ...(row('1').model as HubModelReference), path: 'best.pt', epoch: 12 } })])
    );
    renderWithClient(<ModelRegistry />);
    const hub = await screen.findByRole('link', { name: 'acme/clft @ 3f2a1c9' });
    expect(hub).toHaveAttribute('href', `https://huggingface.co/acme/clft/blob/${COMMIT}/best.pt`);
    expect(screen.getByText('Hugging Face')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Run 1' })).toHaveAttribute('href', '/trainings/t-1');
    expect(screen.getByRole('link', { name: 'Road' })).toHaveAttribute('href', '/projects/road');
    // The line is the model, its run and project; the dataset and checkpoint are behind its toggle.
    expect(screen.queryByText('ZOD')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Show details for acme/clft @ 3f2a1c9' }));
    expect(screen.getByText('ZOD')).toBeInTheDocument();
    expect(screen.getByText('best.pt · epoch 12')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Hide details for acme/clft @ 3f2a1c9' }));
    expect(screen.queryByText('ZOD')).not.toBeInTheDocument();
    expect(service.list).toHaveBeenCalledWith({ page: 1, limit: 30 });
  });

  it('offers reported metrics and lets the reader clear ranking and search', async () => {
    service.list.mockResolvedValue({ ...page([row('1')]), metrics: ['val.loss', 'val.mean_iou'] });
    renderWithClient(<ModelRegistry />);
    await screen.findByText('Run 1');
    expect(screen.queryByRole('combobox', { name: 'Better is' })).not.toBeInTheDocument();
    fireEvent.focus(screen.getByLabelText('Rank by result'));
    fireEvent.mouseDown(screen.getByLabelText('Rank by result'));
    fireEvent.click(await screen.findByRole('option', { name: 'val.mean_iou' }));
    await waitFor(() =>
      expect(service.list).toHaveBeenLastCalledWith(expect.objectContaining({ metric: 'val.mean_iou' }))
    );
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    await waitFor(() => expect(service.list).toHaveBeenLastCalledWith({ page: 1, limit: 30 }));
    expect(screen.getByLabelText('Rank by result')).toHaveValue('');
  });

  it('is limited to a project when given one, and leaves the project column out', async () => {
    service.list.mockResolvedValue(page([row('1')]));
    renderWithClient(<ModelRegistry projectId="p1" title="Models" />);
    await screen.findByRole('link', { name: /acme\/clft/ });
    expect(screen.queryByRole('columnheader', { name: 'Project' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Models' })).toBeInTheDocument();
    expect(service.list).toHaveBeenCalledWith({ projectId: 'p1', page: 1, limit: 30 });
  });

  it('ranks by a result in the direction chosen, and shows each run’s best', async () => {
    service.list.mockResolvedValue(
      page([row('1', { best: { metric: 'val.loss', direction: 'min', value: 0.123456, epoch: 9 } }), row('2')])
    );
    renderWithClient(<ModelRegistry />);
    await screen.findByText('Run 1');
    fireEvent.change(screen.getByLabelText('Rank by result'), { target: { value: ' val.loss ' } });
    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Better is' }));
    fireEvent.click(await screen.findByRole('option', { name: 'Lower' }));
    await waitFor(() =>
      expect(service.list).toHaveBeenLastCalledWith({
        metric: 'val.loss',
        direction: 'min',
        sortBy: 'best',
        order: 'asc',
        page: 1,
        limit: 30
      })
    );
    expect(await screen.findByText('0.1235 (epoch 9)')).toBeInTheDocument();
    expect(screen.getByText('run best')).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'val.loss' })).toBeInTheDocument();
    expect(screen.getAllByText('-').length).toBeGreaterThan(0);
  });

  it('opens how to try a model from its row', async () => {
    service.list.mockResolvedValue(page([row('1')]));
    renderWithClient(<ModelRegistry />);
    fireEvent.click(await screen.findByRole('button', { name: 'Try it' }));
    expect(screen.getByRole('dialog', { name: 'Try acme/clft' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('links straight to a model’s demo Space', async () => {
    service.list.mockResolvedValue(
      page([row('1', { model: { ...(row('1').model as HubModelReference), space: 'acme/clft-demo' } })])
    );
    renderWithClient(<ModelRegistry />);
    expect(await screen.findByRole('link', { name: 'Open demo' })).toHaveAttribute(
      'href',
      'https://huggingface.co/spaces/acme/clft-demo'
    );
  });

  it('offers it from the row menu on a phone', async () => {
    layout.compact = true;
    service.list.mockResolvedValue(page([row('1')]));
    renderWithClient(<ModelRegistry />);
    fireEvent.click(await screen.findByRole('button', { name: 'Actions for acme/clft' }));
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Try it' }));
    expect(screen.getByRole('dialog', { name: 'Try acme/clft' })).toBeInTheDocument();
  });

  it('searches after typing pauses, from the first page', async () => {
    service.list.mockResolvedValue(page([row('1')]));
    renderWithClient(<ModelRegistry />);
    await screen.findByText('Run 1');
    fireEvent.change(screen.getByLabelText('Search'), { target: { value: 'clft' } });
    await waitFor(() => expect(service.list).toHaveBeenLastCalledWith({ search: 'clft', page: 1, limit: 30 }));
  });

  it('pages through a long registry', async () => {
    service.list.mockResolvedValue({ models: [row('1')], pagination: { page: 1, limit: 30, total: 75, pages: 3 } });
    renderWithClient(<ModelRegistry />);
    await screen.findByText('Run 1');
    fireEvent.click(screen.getByRole('button', { name: /next page/i }));
    await waitFor(() => expect(service.list).toHaveBeenLastCalledWith({ page: 2, limit: 30 }));
  });

  it('explains an empty registry, and an empty search', async () => {
    service.list.mockResolvedValue(page([]));
    renderWithClient(<ModelRegistry />);
    expect(await screen.findByText('No models yet')).toBeInTheDocument();
    expect(screen.getByText(/run\.log_model/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Search'), { target: { value: 'zzz' } });
    expect(await screen.findByText('No models match')).toBeInTheDocument();
  });

  it('shows why the registry could not load', async () => {
    service.list.mockRejectedValue(new Error('Access denied to project'));
    renderWithClient(<ModelRegistry projectId="p1" />);
    expect(await screen.findByText('Access denied to project')).toBeInTheDocument();
  });

  it('scores a checkpoint by its own epoch and labels the run’s peak apart from it', async () => {
    service.list.mockResolvedValue(
      page([
        row('1', {
          model: { ...row('1').model, epoch: 1 },
          best: { metric: 'val.iou', direction: 'max', value: 0.8, epoch: 2 },
          checkpoint: { metric: 'val.iou', direction: 'max', value: 0.4, epoch: 1 }
        }),
        row('2', {
          model: { ...row('2').model, epoch: 9 },
          best: { metric: 'val.iou', direction: 'max', value: 0.8, epoch: 2 }
        })
      ])
    );
    renderWithClient(<ModelRegistry />);
    await screen.findByText('Run 1');
    fireEvent.change(screen.getByLabelText('Rank by result'), { target: { value: 'val.iou' } });
    expect(await screen.findByText('0.4 (epoch 1)')).toBeInTheDocument();
    expect(screen.getByText('this checkpoint · run best 0.8 (epoch 2)')).toBeInTheDocument();
    expect(screen.getByText('epoch 9 reported no value · run best 0.8 (epoch 2)')).toBeInTheDocument();
    expect(screen.queryByText('0.8 (epoch 2)')).not.toBeInTheDocument();
  });

  it('shows what a checkpoint scored on suites, each linking to the evidence, and marks the weaker evidence', async () => {
    const evaluations = [
      {
        evaluationId: 'e2',
        suite: { slug: 'road-test', version: 2, name: 'Road' },
        headline: { key: 'mIoU', value: 0.73514, unit: 'ratio' },
        evidence: 'observed' as const,
        receivedAt: '2026-10-02T00:00:00.000Z'
      },
      {
        evaluationId: 'e1',
        suite: { slug: 'road-test', version: 1, name: 'Road' },
        headline: { key: 'mIoU', value: 0.6, unit: 'ratio' },
        evidence: 'reported' as const,
        receivedAt: '2026-10-01T00:00:00.000Z'
      }
    ];
    service.list.mockResolvedValue(page([row('1', { evaluations }), row('2')]));
    renderWithClient(<ModelRegistry />);
    const toggles = await screen.findAllByRole('button', { name: /^Show details for/ });
    fireEvent.click(toggles[0]);
    const first = await screen.findByRole('link', { name: 'road-test@2 mIoU 0.7351' });
    expect(first).toHaveAttribute('href', '/evaluations/e2');
    expect(screen.getByRole('link', { name: 'road-test@1 mIoU 0.6' })).toHaveAttribute('href', '/evaluations/e1');
    const line = screen.getByLabelText('Evaluations');
    expect(line).toHaveTextContent('Evaluated: road-test@2 mIoU 0.7351 · road-test@1 mIoU 0.6 (reported)');
    expect(screen.getAllByLabelText('Evaluations')).toHaveLength(1);
  });

  it('lists the suites a checkpoint was evaluated on in a row on a phone, and leaves out the line when there are none', async () => {
    layout.compact = true;
    service.list.mockResolvedValue(
      page([
        row('1', {
          evaluations: [
            {
              evaluationId: 'e1',
              suite: { slug: 'road-test', version: 1, name: 'Road' },
              headline: { key: 'mIoU', value: 0.7 },
              evidence: 'observed',
              receivedAt: '2026-10-01T00:00:00.000Z'
            }
          ]
        }),
        row('2')
      ])
    );
    renderWithClient(<ModelRegistry />);
    expect(await screen.findByText('road-test@1 mIoU 0.7')).toBeInTheDocument();
    expect(screen.getAllByText('Evaluated')).toHaveLength(1);
  });

  it('is a list of rows on a phone, each leading to the run', async () => {
    layout.compact = true;
    service.list.mockResolvedValue(
      page([row('1', { best: { metric: 'val.loss', direction: 'min', value: 0.5, epoch: 2 } })])
    );
    renderWithClient(<ModelRegistry />);
    expect(await screen.findByText('acme/clft @ 3f2a1c9')).toBeInTheDocument();
    expect(screen.getByText('Run 1 · Road')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /acme\/clft @ 3f2a1c9/ })).toHaveAttribute('href', '/trainings/t-1');
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  describe('models Visin keeps', () => {
    const origin = 'http://localhost:4010/api/trainings/t-1/models';

    it('shows one row for the .pth and its ONNX export, each downloadable, with licence and preprocessing', async () => {
      service.list.mockResolvedValue(
        page([
          stored('m1'),
          stored('m2', {
            format: 'onnx',
            fileId: 'models/t-1/m2.onnx',
            filename: 'ISEAUTO_CLFT-epoch99.onnx',
            size: 644_245_094,
            sha256: 'b'.repeat(64),
            sourceSha256: PTH_SHA
          })
        ])
      );
      renderWithClient(<ModelRegistry />);
      expect(await screen.findByText('ISEAUTO_CLFT-epoch99.pth')).toBeInTheDocument();
      expect(screen.getAllByRole('row')).toHaveLength(2); // the header and one model

      expect(screen.getByRole('link', { name: 'Download ISEAUTO_CLFT-epoch99.pth (pth)' })).toHaveAttribute(
        'href',
        `${origin}/m1/file`
      );
      expect(screen.getByRole('link', { name: 'Download ISEAUTO_CLFT-epoch99.onnx (onnx)' })).toHaveAttribute(
        'href',
        `${origin}/m2/file`
      );
      expect(screen.getByText('.pth · 1.2 GB')).toBeInTheDocument();
      expect(screen.getByText('.onnx · 614.4 MB')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'View the outputs of ISEAUTO_CLFT-epoch99.pth' })).toHaveAttribute(
        'href',
        '/trainings/t-1?tab=models&model=m1'
      );
      expect(screen.queryByText('Licence CC BY 4.0 · TalTech')).not.toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: /^Show details for/ }));
      expect(screen.getByText('Licence CC BY 4.0 · TalTech')).toBeInTheDocument();
      expect(
        screen.getByText('input 384 px · camera mean 0.485, 0.456, 0.406 · std 0.229, 0.224, 0.225')
      ).toBeInTheDocument();
      expect(screen.getByText('epoch 99')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Try it' })).not.toBeInTheDocument();
    });

    it('keeps two different checkpoints of one run apart', async () => {
      service.list.mockResolvedValue(
        page([stored('m1'), stored('m2', { sha256: 'c'.repeat(64), filename: 'other.pth' })])
      );
      renderWithClient(<ModelRegistry />);
      await screen.findByText('other.pth');
      expect(screen.getAllByRole('row')).toHaveLength(3);
    });

    it('offers no link for a model that cannot be served, and says why', async () => {
      service.list.mockResolvedValue(
        page([
          stored('m1', { license: undefined, credit: undefined }),
          stored('m2', { status: 'verifying', sha256: undefined, filename: 'verifying.pth' }),
          stored('m3', {
            status: 'failed',
            verifyError: 'The file does not match the SHA-256 that was declared',
            sha256: 'd'.repeat(64),
            filename: 'failed.pth'
          })
        ])
      );
      renderWithClient(<ModelRegistry />);
      expect(await screen.findByText('.pth · 1.2 GB · Licence not stated')).toBeInTheDocument();
      expect(screen.getByText('.pth · 1.2 GB · Being verified')).toBeInTheDocument();
      expect(
        screen.getByText('.pth · 1.2 GB · Failed verification: The file does not match the SHA-256 that was declared')
      ).toBeInTheDocument();
      expect(screen.queryByRole('link', { name: /Download/ })).not.toBeInTheDocument();
      expect(screen.queryByText('Licence not stated')).not.toBeInTheDocument();
      for (const button of screen.getAllByRole('button', { name: /^Show details/ })) fireEvent.click(button);
      expect(screen.getByText('Licence not stated')).toBeInTheDocument();
    });

    it('offers each format from the row menu on a phone', async () => {
      layout.compact = true;
      service.list.mockResolvedValue(
        page([
          stored('m1'),
          stored('m2', {
            format: 'onnx',
            fileId: 'models/t-1/m2.onnx',
            size: 10,
            sha256: 'b'.repeat(64),
            sourceSha256: PTH_SHA
          })
        ])
      );
      renderWithClient(<ModelRegistry />);
      fireEvent.click(await screen.findByRole('button', { name: 'Actions for ISEAUTO_CLFT-epoch99.pth' }));
      expect(await screen.findByRole('menuitem', { name: 'Download .pth' })).toBeInTheDocument();
      expect(screen.getByRole('menuitem', { name: 'Download .onnx' })).toBeInTheDocument();
      expect(screen.queryByRole('menuitem', { name: 'Try it' })).not.toBeInTheDocument();
    });

    it('lists them beside the Hub models', async () => {
      service.list.mockResolvedValue(page([row('h1'), stored('m1')]));
      renderWithClient(<ModelRegistry />);
      expect(await screen.findByRole('link', { name: 'acme/clft @ 3f2a1c9' })).toBeInTheDocument();
      expect(screen.getByText('ISEAUTO_CLFT-epoch99.pth')).toBeInTheDocument();
      expect(screen.getAllByRole('button', { name: 'Try it' })).toHaveLength(1);
    });
  });
});
