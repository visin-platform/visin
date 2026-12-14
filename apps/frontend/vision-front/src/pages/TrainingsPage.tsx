import React from 'react';
import { Box, Container, Alert } from '@mui/material';
import { PageHeader, usePageTitle, errorMessage, LiveUpdatesButton } from '@visin/frontend-core';
import TrainingsTable from '../components/TrainingsTable';
import TrainingFilters from '../components/TrainingFilters';
import TrainingFormDialog from '../components/TrainingFormDialog';
import { useTrainingsPage } from '../queries/useTrainingsPage';
import BulkActionsBar from '../components/trainings/BulkActionsBar';
import DeleteTrainingDialog from '../components/trainings/DeleteTrainingDialog';
import DeleteMultipleTrainingsDialog from '../components/trainings/DeleteMultipleTrainingsDialog';
import DeletedTrainings from '../components/trainings/DeletedTrainings';
import PageBreadcrumbs from '../components/common/PageBreadcrumbs';

const TrainingsPage: React.FC = () => {
  // Set page title
  usePageTitle('Runs - Vision');

  const {
    isAuthenticated,
    canWrite,
    canDeleteSelected,
    page,
    rowsPerPage,
    searchTerm,
    setSearchTerm,
    sortBy,
    sortOrder,
    createModalOpen,
    trainingName,
    setTrainingName,
    trainingDescription,
    setTrainingDescription,
    selectedProjectId,
    setSelectedProjectId,
    selectedStatus,
    setSelectedStatus,
    trainingTags,
    setTrainingTags,
    projects,
    loadingProjects,
    creating,
    createError,
    createSuccess,
    editingTrainingId,
    deleteDialogOpen,
    setDeleteDialogOpen,
    selectedTrainingIds,
    deleteMultipleDialogOpen,
    setDeleteMultipleDialogOpen,
    selectedTags,
    setSelectedTags,
    availableTags,
    excludedTags,
    setExcludedTags,
    isLoading,
    isPlaceholderData,
    error,
    displayTrainings,
    totalCount,
    exportToCSV,
    handleChangePage,
    handleChangeRowsPerPage,
    handleSort,
    handleCreateTraining,
    handleCloseModal,
    handleEditTraining,
    handleDeleteClick,
    handleConfirmDelete,
    handleSelectTraining,
    handleSelectAll,
    handleCompareSelected,
    handleDeleteSelected,
    projectNames,
    livePaused,
    toggleLive
  } = useTrainingsPage();

  const editingTraining = displayTrainings.find((row) => row._id === editingTrainingId);

  return (
    <Container maxWidth="xl" sx={{ pb: 4 }}>
      <PageBreadcrumbs items={[{ label: 'Runs', current: true }]} />
      <PageHeader title="Runs" subtitle="Your latest runs, grouped by project." hideTitleOnPhone />
      <TrainingFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        selectedTags={selectedTags}
        onTagsChange={setSelectedTags}
        excludedTags={excludedTags}
        onExcludedTagsChange={setExcludedTags}
        availableTags={availableTags}
      />

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {errorMessage(error, 'Failed to load runs')}
        </Alert>
      )}

      <BulkActionsBar
        selectedCount={selectedTrainingIds.size}
        onExport={exportToCSV}
        onCompare={handleCompareSelected}
        onDelete={() => setDeleteMultipleDialogOpen(true)}
        isAuthenticated={canDeleteSelected}
      />

      {toggleLive && <LiveUpdatesButton paused={livePaused} onToggle={toggleLive} />}

      <Box aria-busy={isPlaceholderData}>
        <TrainingsTable
          canWrite={canWrite}
          trainings={displayTrainings}
          isLoading={isLoading}
          page={page}
          rowsPerPage={rowsPerPage}
          total={totalCount}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          onEdit={handleEditTraining}
          onDelete={handleDeleteClick}
          searchTerm={searchTerm}
          selectedTrainingIds={selectedTrainingIds}
          onSelectTraining={handleSelectTraining}
          onSelectAll={handleSelectAll}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={handleSort}
          isAuthenticated={isAuthenticated}
          projectNames={projectNames}
        />
      </Box>

      {isAuthenticated && (
        <Box sx={{ mt: 3 }}>
          <DeletedTrainings />
        </Box>
      )}

      {/* Create/Edit Training Modal */}
      <TrainingFormDialog
        open={createModalOpen}
        onClose={handleCloseModal}
        onSubmit={handleCreateTraining}
        isEditing={!!editingTrainingId}
        isCreating={creating}
        isLoadingData={loadingProjects}
        trainingName={trainingName}
        onNameChange={setTrainingName}
        trainingDescription={trainingDescription}
        onDescriptionChange={setTrainingDescription}
        dataset={editingTraining?.dataset}
        datasetId={editingTraining?.datasetId}
        selectedProjectId={selectedProjectId}
        onProjectChange={setSelectedProjectId}
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
        trainingTags={trainingTags}
        onTagsChange={setTrainingTags}
        availableTags={availableTags}
        projects={projects}
        error={createError}
        success={createSuccess}
        loadingProjects={loadingProjects}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteTrainingDialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleConfirmDelete}
        isDeleting={creating}
      />

      {/* Delete Multiple Confirmation Dialog */}
      <DeleteMultipleTrainingsDialog
        open={deleteMultipleDialogOpen}
        onClose={() => setDeleteMultipleDialogOpen(false)}
        onConfirm={handleDeleteSelected}
        count={selectedTrainingIds.size}
        isDeleting={creating}
      />
    </Container>
  );
};

export default TrainingsPage;
