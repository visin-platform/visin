import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { trainingService } from '../services/trainingService';
import { projectService } from '../services/projectService';
import { useTrainingTags } from './useTrainingTags';
import { Training } from '../types/index';
import { queryKeys } from './keys';

export const useTrainingEdit = (training: Training | undefined, refetch: () => void) => {
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editStatus, setEditStatus] = useState<Training['status']>('pending');
  const [editTags, setEditTags] = useState<string[]>([]);
  const [editProjectId, setEditProjectId] = useState('');

  // Both only feed pickers inside the dialog, so they load once it is open and
  // the dialog renders its own loading state meanwhile. Opening used to await
  // all of this — projects, every dataset analysis, and 1000 trainings to
  // collect their tags — before the dialog appeared at all.
  const { data: projectsData, isLoading: editLoadingProjects } = useQuery({
    queryKey: queryKeys.projects('all'),
    queryFn: () => projectService.getProjects(),
    staleTime: 5 * 60 * 1000,
    enabled: editDialogOpen
  });
  const { availableTags } = useTrainingTags(editDialogOpen);

  const updateMutation = useMutation({
    mutationFn: () => {
      if (!training) throw new Error('No training to update');
      return trainingService.updateTraining(training._id, {
        name: editName.trim(),
        description: editDescription.trim(),
        // The dataset is not sent: it is fixed when the run is reported, and leaving it out leaves it untouched.
        projectId: editProjectId || undefined,
        status: editStatus,
        tags: editTags
      });
    },
    onSuccess: () => {
      refetch();
      setEditDialogOpen(false);
    }
  });

  const handleEditTraining = () => {
    if (!training) return;

    setEditName(training.name);
    setEditDescription(training.description || '');
    setEditProjectId(training.projectId || '');
    setEditStatus(training.status);
    setEditTags(training.tags || []);
    setEditDialogOpen(true);
  };

  const handleEditConfirm = async () => {
    if (!training || !editName.trim()) return;
    updateMutation.mutate();
  };

  const handleEditCancel = () => {
    setEditDialogOpen(false);
    setEditName('');
    setEditDescription('');
    setEditStatus('pending');
    setEditTags([]);
    updateMutation.reset();
  };

  return {
    editDialogOpen,
    handleEditTraining,
    handleEditConfirm,
    handleEditCancel,
    editName,
    setEditName,
    editDescription,
    setEditDescription,
    editProjectId,
    setEditProjectId,
    editStatus,
    setEditStatus,
    editTags,
    setEditTags,
    availableTags,
    editProjects: projectsData?.data || [],
    editLoadingProjects,
    isUpdating: updateMutation.isPending,
    updateError:
      updateMutation.error instanceof Error
        ? updateMutation.error.message
        : updateMutation.error
          ? 'Failed to update training'
          : null,
    updateSuccess: updateMutation.isSuccess ? 'Training updated successfully' : null
  };
};
