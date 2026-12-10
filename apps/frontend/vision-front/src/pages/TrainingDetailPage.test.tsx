vi.mock('../queries/useWriteCapabilities', async () => {
  const { useAuth } = await import('../contexts/AuthContext');
  return {
    useWriteCapabilities: () => {
      const { isAuthenticated } = useAuth();
      return (id?: string) => !!id && isAuthenticated;
    }
  };
});
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { clearVisits, readVisits } from '@visin/frontend-core';

const useTrainingDetailMock = vi.fn();
vi.mock('../queries/useTrainingDetail', () => ({
  useTrainingDetail: (...args: unknown[]) => useTrainingDetailMock(...args)
}));

const useTrainingEditMock = vi.fn();
vi.mock('../queries/useTrainingEdit', () => ({
  useTrainingEdit: (...args: unknown[]) => useTrainingEditMock(...args)
}));

const useTrainingActionsMock = vi.fn();
vi.mock('../hooks/useTrainingActions', () => ({
  useTrainingActions: (...args: unknown[]) => useTrainingActionsMock(...args)
}));

const useAuthMock = vi.fn();
vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => useAuthMock()
}));

const getProjectByIdMock = vi.fn();
vi.mock('../services/projectService', () => ({
  projectService: {
    getProjectById: (...args: unknown[]) => getProjectByIdMock(...args)
  }
}));

const updateTrainingMock = vi.fn();
vi.mock('../services/trainingService', () => ({
  trainingService: { updateTraining: (...args: unknown[]) => updateTrainingMock(...args) }
}));

vi.mock('../components/TrainingOverviewTab', () => ({
  default: (props: any) => (
    <div data-testid="overview-tab">
      <span data-testid="can-edit">{String(props.canEdit)}</span>
      <button onClick={() => props.onSaveNotes('seed 2')}>save-notes</button>
    </div>
  )
}));
vi.mock('../components/TrainingEpochsTab', () => ({
  default: (props: any) => (
    <div data-testid="epochs-tab">
      <button onClick={() => props.onDeleteClick({ epoch: 3 })}>delete-epoch</button>
    </div>
  )
}));
vi.mock('../components/TrainingEvaluationsTab', () => ({ default: () => <div data-testid="test-results-tab" /> }));
vi.mock('../components/TrainingConfigTab', () => ({ default: () => <div data-testid="config-tab" /> }));
vi.mock('../components/TrainingVisualizationsTab', () => ({
  default: () => <div data-testid="visualizations-tab" />
}));
vi.mock('../components/TrainingSystemInfoTab', () => ({ default: () => <div data-testid="system-info-tab" /> }));
vi.mock('../components/TrainingBenchmarksTab', () => ({ default: () => <div data-testid="benchmarks-tab" /> }));
vi.mock('../components/training/TrainingModelsTab', () => ({
  default: (props: any) => (
    <div data-testid="models-tab">
      {`selected:${props.selectedModelId}`}
      <button onClick={() => props.onSelectModel('m2')}>select-m2</button>
      <button onClick={() => props.onShowTab('epochs')}>show-epochs</button>
    </div>
  )
}));

vi.mock('../components/TrainingFormDialog', () => ({
  default: (props: any) =>
    props.open ? (
      <div data-testid="training-form-dialog">
        <button onClick={() => props.onSubmit()}>submit-edit-training</button>
      </div>
    ) : null
}));

vi.mock('../components/training/UploadResultsDialog', () => ({
  default: (props: any) => (props.open ? <div data-testid="upload-results-dialog" /> : null)
}));

vi.mock('../components/training/LatexExportDialog', () => ({
  default: (props: any) => (props.open ? <div data-testid="latex-export-dialog" /> : null)
}));

vi.mock('../components/training/DeleteConfirmationDialog', () => ({
  default: (props: any) =>
    props.open ? (
      <div data-testid={`delete-dialog-${props.title.replace(/\s+/g, '-')}`}>
        <button onClick={() => props.onConfirm()}>{`confirm-${props.title}`}</button>
      </div>
    ) : null
}));

vi.mock('../components/training/TrainingDetailHeader', () => ({
  default: (props: any) => (
    <div data-testid="training-header">
      <span>{props.training.name}</span>
      <button onClick={() => props.onEdit()}>open-edit</button>
      <button onClick={() => props.onDeleteClick()}>open-delete-training</button>
      <button onClick={() => props.onRefresh()}>refresh</button>
      <button onClick={() => props.onUse()}>open-use</button>
    </div>
  )
}));

vi.mock('../components/training/TrainingDetailTabs', () => ({
  default: (props: any) => (
    <div data-testid="training-tabs">
      <span data-testid="active-tab">{props.value}</span>
      <span data-testid="omitted-tabs">{(props.omit ?? []).join(',')}</span>
      {props.showModels && <span>has-models-tab</span>}
      {['overview', 'epochs', 'evaluations', 'visualizations', 'models', 'system-info', 'config', 'benchmarks'].map(
        (name) => (
          <button key={name} onClick={() => props.onChange({}, name)}>{`tab-${name}`}</button>
        )
      )}
    </div>
  )
}));

const benchmarkProbeMock = vi.fn();
vi.mock('../queries/useBenchmarks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../queries/useBenchmarks')>()),
  useBenchmarkProbe: () => benchmarkProbeMock()
}));
const visualizationTypesProbeMock = vi.fn();
vi.mock('../queries/useTrainingVisualizations', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../queries/useTrainingVisualizations')>()),
  useVisualizationTypesProbe: () => visualizationTypesProbeMock()
}));

vi.mock('../components/guide/SampleTour', () => ({
  default: (props: { onDeleteSample: () => void }) => <button onClick={props.onDeleteSample}>tour-delete-sample</button>
}));

vi.mock('../components/common/PageBreadcrumbs', () => ({
  default: (props: any) => <div data-testid="breadcrumbs">{props.items.map((i: any) => i.label).join('>')}</div>
}));

import TrainingDetailPage from './TrainingDetailPage';

const baseTrainingDetail = (overrides: Record<string, unknown> = {}) => ({
  training: { _id: 'tr1', uuid: 'uuid-1', name: 'Training One', description: 'desc', projectId: null },
  epochs: [],
  isLoading: false,
  error: null,
  refetch: vi.fn(),
  config: null,
  configLoading: false,
  allEvaluations: [],
  evaluationsLoading: false,
  availableEpochs: [],
  ...overrides
});

const baseTrainingEdit = () => ({
  editDialogOpen: false,
  handleEditTraining: vi.fn(),
  handleEditConfirm: vi.fn(),
  handleEditCancel: vi.fn(),
  editName: '',
  setEditName: vi.fn(),
  editDescription: '',
  setEditDescription: vi.fn(),
  editConfigId: '',
  setEditConfigId: vi.fn(),
  editDatasetId: '',
  setEditDatasetId: vi.fn(),
  editProjectId: '',
  setEditProjectId: vi.fn(),
  editStatus: 'pending',
  setEditStatus: vi.fn(),
  editTags: [],
  setEditTags: vi.fn(),
  availableTags: [],
  editConfigs: [],
  editDatasets: [],
  editProjects: [],
  editLoadingConfigs: false,
  editLoadingDatasets: false,
  editLoadingProjects: false,
  isUpdating: false,
  updateError: null,
  updateSuccess: null
});

const baseTrainingActions = () => ({
  uploading: false,
  uploadError: null,
  uploadSuccess: null,
  deleteOpen: false,
  setDeleteOpen: vi.fn(),
  deleteTarget: null,
  trainingDeleteOpen: false,
  setTrainingDeleteOpen: vi.fn(),
  uploadResultsOpen: false,
  setUploadResultsOpen: vi.fn(),
  uploadResults: null,
  latexModalOpen: false,
  setLatexModalOpen: vi.fn(),
  latexCode: '',
  handleFileUpload: vi.fn(),
  handleDeleteClick: vi.fn(),
  handleConfirmDelete: vi.fn(),
  handleConfirmDeleteTraining: vi.fn(),
  handleDeleteEvaluation: vi.fn(),
  handleLatexExport: vi.fn()
});

const renderPage = (path = '/trainings/tr1') => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/trainings/:id" element={<TrainingDetailPage />} />
          <Route path="/trainings" element={<div>trainings-list</div>} />
          <Route path="/projects/:id" element={<div>project-page</div>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
};

describe('TrainingDetailPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthMock.mockReturnValue({ isAuthenticated: true });
    useTrainingDetailMock.mockReturnValue(baseTrainingDetail());
    benchmarkProbeMock.mockReturnValue({ data: undefined });
    visualizationTypesProbeMock.mockReturnValue({ data: undefined });
    useTrainingEditMock.mockReturnValue(baseTrainingEdit());
    useTrainingActionsMock.mockReturnValue(baseTrainingActions());
    getProjectByIdMock.mockResolvedValue({ data: null });
  });

  it('notes the run as visited once it has loaded', () => {
    clearVisits();
    useTrainingDetailMock.mockReturnValue(baseTrainingDetail({ training: null, isLoading: true }));
    const { unmount } = renderPage();
    expect(readVisits()).toEqual([]);
    unmount();

    useTrainingDetailMock.mockReturnValue(baseTrainingDetail());
    renderPage();
    expect(readVisits()).toMatchObject([{ kind: 'training', id: 'tr1', name: 'Training One', path: '/trainings/tr1' }]);
  });

  describe('use this run', () => {
    it('shows the snippets for this run and closes', async () => {
      renderPage();
      fireEvent.click(screen.getByText('open-use'));
      expect(await screen.findByRole('dialog', { name: 'Use this run' })).toBeInTheDocument();
      expect(screen.getByText(/api\.training\("uuid-1"\)/)).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: 'Close' }));
      await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Use this run' })).not.toBeInTheDocument());
    });
  });

  describe('run notes', () => {
    it('are saved on the run, then the run is read again', async () => {
      const detail = baseTrainingDetail();
      useTrainingDetailMock.mockReturnValue(detail);
      updateTrainingMock.mockResolvedValue({ data: {} });
      renderPage();
      expect(screen.getByTestId('can-edit')).toHaveTextContent('true');
      fireEvent.click(screen.getByText('save-notes'));
      await waitFor(() => expect(updateTrainingMock).toHaveBeenCalledWith('tr1', { notes: 'seed 2' }));
      await waitFor(() => expect(detail.refetch).toHaveBeenCalled());
    });

    it('cannot be edited by someone who may not write to the run', () => {
      useAuthMock.mockReturnValue({ isAuthenticated: false });
      renderPage();
      expect(screen.getByTestId('can-edit')).toHaveTextContent('false');
    });
  });

  describe('after the training is deleted', () => {
    const sample = () => {
      useTrainingDetailMock.mockReturnValue(
        baseTrainingDetail({ training: { _id: 'tr1', uuid: 'u', name: 'Sample run', projectId: 'p1' } })
      );
      getProjectByIdMock.mockResolvedValue({ data: { _id: 'p1', slug: 'road-seg', name: 'Road scenes' } });
    };
    const deleted = () =>
      (useTrainingActionsMock.mock.calls.at(-1)![0] as { onTrainingDeleted: () => void }).onTrainingDeleted();

    it('goes back to the project when the sample was deleted from its tour', async () => {
      sample();
      const actions = baseTrainingActions();
      useTrainingActionsMock.mockReturnValue(actions);
      renderPage('/trainings/tr1?guide=sample');
      await waitFor(() => expect(screen.getByTestId('breadcrumbs')).toHaveTextContent('Road scenes'));

      fireEvent.click(screen.getByText('tour-delete-sample'));
      expect(actions.setTrainingDeleteOpen).toHaveBeenCalledWith(true);
      deleted();
      expect(await screen.findByText('project-page')).toBeInTheDocument();
    });

    it('goes to Trainings otherwise', async () => {
      sample();
      renderPage();
      await waitFor(() => expect(screen.getByTestId('breadcrumbs')).toHaveTextContent('Road scenes'));
      deleted();
      expect(await screen.findByText('trainings-list')).toBeInTheDocument();
    });
  });

  it('shows a spinner while loading', () => {
    useTrainingDetailMock.mockReturnValue(baseTrainingDetail({ isLoading: true }));
    renderPage();
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('shows an error message when the training fails to load', () => {
    useTrainingDetailMock.mockReturnValue(baseTrainingDetail({ error: new Error('boom'), training: null }));
    renderPage();
    expect(screen.getByText('boom')).toBeInTheDocument();
  });

  it('renders the overview tab by default with breadcrumbs falling back to Runs', () => {
    renderPage();
    expect(screen.getByTestId('overview-tab')).toBeInTheDocument();
    expect(screen.getByTestId('breadcrumbs')).toHaveTextContent('Projects>Runs>Training One');
    expect(screen.getByTestId('training-header')).toHaveTextContent('Training One');
  });

  it('switches tabs when TrainingDetailTabs reports a change', () => {
    renderPage();
    fireEvent.click(screen.getByText('tab-epochs'));
    expect(screen.getByTestId('epochs-tab')).toBeInTheDocument();
    expect(screen.queryByTestId('overview-tab')).not.toBeInTheDocument();

    fireEvent.click(screen.getByText('tab-benchmarks'));
    expect(screen.getByTestId('benchmarks-tab')).toBeInTheDocument();
  });

  it('opens the tab the URL names, and falls back to the overview for one it does not know', () => {
    renderPage('/trainings/tr1?tab=epochs');
    expect(screen.getByTestId('epochs-tab')).toBeInTheDocument();
    cleanup();
    renderPage('/trainings/tr1?tab=nonsense');
    expect(screen.getByTestId('overview-tab')).toBeInTheDocument();
  });

  it('leaves out the tabs the run cannot fill, once their counts are known', () => {
    benchmarkProbeMock.mockReturnValue({ data: { data: { pagination: { total: 0 } } } });
    visualizationTypesProbeMock.mockReturnValue({ data: { data: { types: ['prediction'] } } });
    useTrainingDetailMock.mockReturnValue(
      baseTrainingDetail({ epochs: [{ epoch: 1, results: { system_info: { memory_used_gb: 2 } } }] })
    );
    renderPage();

    // No config and no benchmarks; it has system info and frames. Evaluations stays for a writer, who uploads there.
    expect(screen.getByTestId('omitted-tabs')).toHaveTextContent(/^config,benchmarks$/);
  });

  it('offers the Models tab only for a run that keeps a model, and keeps the chosen checkpoint in the URL', () => {
    renderPage('/trainings/tr1?tab=models&model=m1');
    // No stored model: the tab is not there, so its URL lands on the overview.
    expect(screen.getByTestId('overview-tab')).toBeInTheDocument();
    expect(screen.queryByText('has-models-tab')).not.toBeInTheDocument();
    cleanup();

    const stored = {
      _id: 'm1',
      provider: 'visin',
      kind: 'model',
      fileId: 'models/a.pth',
      format: 'pth',
      status: 'ready'
    };
    useTrainingDetailMock.mockReturnValue(
      baseTrainingDetail({
        training: { _id: 'tr1', uuid: 'uuid-1', name: 'Training One', projectId: null, models: [stored] }
      })
    );
    renderPage('/trainings/tr1?tab=models&model=m1');
    expect(screen.getByText('has-models-tab')).toBeInTheDocument();
    expect(screen.getByTestId('models-tab')).toHaveTextContent('selected:m1');
    fireEvent.click(screen.getByText('select-m2'));
    expect(screen.getByTestId('models-tab')).toHaveTextContent('selected:m2');
    fireEvent.click(screen.getByText('show-epochs'));
    expect(screen.getByTestId('epochs-tab')).toBeInTheDocument();
  });

  it('opens the edit dialog from the header and submits the edit', () => {
    const hookReturn = baseTrainingEdit();
    useTrainingEditMock.mockReturnValue(hookReturn);
    renderPage();

    fireEvent.click(screen.getByText('open-edit'));
    expect(hookReturn.handleEditTraining).toHaveBeenCalled();
  });

  it('renders the edit dialog when editDialogOpen is true and submits', () => {
    const hookReturn = { ...baseTrainingEdit(), editDialogOpen: true };
    useTrainingEditMock.mockReturnValue(hookReturn);
    renderPage();

    fireEvent.click(screen.getByText('submit-edit-training'));
    expect(hookReturn.handleEditConfirm).toHaveBeenCalled();
  });

  it('opens the delete-training dialog and confirms deletion', () => {
    const actionsReturn = baseTrainingActions();
    useTrainingActionsMock.mockReturnValue(actionsReturn);
    renderPage();

    fireEvent.click(screen.getByText('open-delete-training'));
    expect(actionsReturn.setTrainingDeleteOpen).toHaveBeenCalledWith(true);
  });

  it('renders the delete-training confirmation dialog and confirms', () => {
    const actionsReturn = { ...baseTrainingActions(), trainingDeleteOpen: true };
    useTrainingActionsMock.mockReturnValue(actionsReturn);
    renderPage();

    fireEvent.click(screen.getByText('confirm-Delete Run'));
    expect(actionsReturn.handleConfirmDeleteTraining).toHaveBeenCalled();
  });

  it('deletes an epoch from the epochs tab, opening the delete-epoch dialog', () => {
    const actionsReturn = { ...baseTrainingActions(), deleteOpen: true, deleteTarget: { epoch: 3 } };
    useTrainingActionsMock.mockReturnValue(actionsReturn);
    renderPage();

    fireEvent.click(screen.getByText('tab-epochs'));
    fireEvent.click(screen.getByText('delete-epoch'));
    expect(actionsReturn.handleDeleteClick).toHaveBeenCalledWith({ epoch: 3 });

    fireEvent.click(screen.getByText('confirm-Delete Epoch'));
    expect(actionsReturn.handleConfirmDelete).toHaveBeenCalled();
  });

  it('refreshes training data when the header refresh button is clicked', () => {
    const detailReturn = baseTrainingDetail();
    useTrainingDetailMock.mockReturnValue(detailReturn);
    renderPage();

    fireEvent.click(screen.getByText('refresh'));
    expect(detailReturn.refetch).toHaveBeenCalled();
  });

  it('shows the project breadcrumb when the training has a projectId', async () => {
    useTrainingDetailMock.mockReturnValue(
      baseTrainingDetail({ training: { _id: 'tr1', uuid: 'uuid-1', name: 'Training One', projectId: 'proj1' } })
    );
    getProjectByIdMock.mockResolvedValue({ data: { _id: 'proj1', name: 'Project X', slug: 'project-x' } });
    renderPage();

    await waitFor(() => expect(screen.getByTestId('breadcrumbs')).toHaveTextContent('Project X>Runs>Training One'));
  });
});
