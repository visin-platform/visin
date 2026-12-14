import React, { useEffect, useId, useRef, useState } from 'react';
import {
  FormDialog,
  FormSection,
  OwnerPicker,
  VisibilitySwitch,
  type OwnerRef,
  type OwnerGroup
} from '@visin/frontend-core';
import { TextField, Alert, Accordion, AccordionSummary, AccordionDetails, Typography } from '@mui/material';
import { ExpandMore as ExpandMoreIcon } from '@mui/icons-material';
import TaxonomyEditor from './taxonomy/TaxonomyEditor';
import CostingEditor from './taxonomy/CostingEditor';
import { ProjectCosting, ProjectTaxonomy } from '../types/taxonomy';

interface ProjectFormDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: () => Promise<void>;
  isCreating: boolean;
  name: string;
  onNameChange: (value: string) => void;
  description: string;
  onDescriptionChange: (value: string) => void;
  isPublic: boolean;
  onIsPublicChange: (value: boolean) => void;
  owner: OwnerRef;
  onOwnerChange: (value: OwnerRef) => void;
  userId: string;
  groups: OwnerGroup[];
  groupsLoading?: boolean;
  groupsError?: boolean;
  canShare: boolean;
  taxonomy: ProjectTaxonomy;
  onTaxonomyChange: (taxonomy: ProjectTaxonomy) => void;
  costing: ProjectCosting;
  onCostingChange: (costing: ProjectCosting) => void;
  error: string | null;
  success: string | null;
}

export const ProjectFormDialog: React.FC<ProjectFormDialogProps> = ({
  open,
  onClose,
  onSubmit,
  isCreating,
  name,
  onNameChange,
  description,
  onDescriptionChange,
  isPublic,
  onIsPublicChange,
  owner,
  onOwnerChange,
  userId,
  groups,
  groupsLoading,
  groupsError,
  canShare,
  taxonomy,
  onTaxonomyChange,
  costing,
  onCostingChange,
  error,
  success
}) => {
  const nameId = useId();
  const nameInput = useRef<HTMLInputElement>(null);
  const [needsName, setNeedsName] = useState(false);
  useEffect(() => {
    if (!open) setNeedsName(false);
  }, [open]);
  const nameError = needsName && !name.trim() ? 'Enter a project name.' : undefined;
  const errors = [
    ...(nameError ? [{ message: nameError, fieldId: nameId }] : []),
    ...(error ? [{ message: error }] : [])
  ];
  return (
    <FormDialog
      open={open}
      title="Create New Project"
      onCancel={onClose}
      onSubmit={() => {
        if (name.trim()) void onSubmit();
        else {
          setNeedsName(true);
          nameInput.current?.focus();
        }
      }}
      submitLabel="Create"
      submittingLabel="Creating project…"
      busy={isCreating}
      errors={errors}
    >
      {success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {success}
        </Alert>
      )}
      <TextField
        autoFocus
        id={nameId}
        inputRef={nameInput}
        margin="dense"
        label="Project Name"
        fullWidth
        variant="outlined"
        value={name}
        error={Boolean(nameError)}
        helperText={nameError}
        slotProps={{ htmlInput: { 'aria-required': true, readOnly: isCreating } }}
        onChange={(e) => onNameChange(e.target.value)}
        placeholder="e.g., Autonomous Driving Research"
        sx={{ mb: 2 }}
      />
      <TextField
        margin="dense"
        label="Description (Optional)"
        fullWidth
        multiline
        rows={3}
        variant="outlined"
        value={description}
        onChange={(e) => onDescriptionChange(e.target.value)}
        placeholder="Add a description for this project..."
        slotProps={{ htmlInput: { readOnly: isCreating } }}
        sx={{ mb: 2 }}
      />
      <FormSection label="Ownership and visibility">
        <OwnerPicker
          value={owner}
          onChange={onOwnerChange}
          userId={userId}
          groups={groups}
          disabled={isCreating || groupsLoading}
          helperText={groupsError ? 'Could not load your groups' : undefined}
        />
        <VisibilitySwitch
          value={isPublic ? 'public' : 'private'}
          onChange={(value) => onIsPublicChange(value === 'public')}
          canMakePublic={canShare}
          disabled={isCreating || !canShare}
        />
        <Typography variant="body2" color="text.secondary">
          Trainings, results and configs follow this project's visibility.
        </Typography>
      </FormSection>
      <Accordion sx={{ mt: 2 }} disableGutters elevation={0} variant="outlined">
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            Customise how results are labelled (optional)
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          <TaxonomyEditor value={taxonomy} onChange={onTaxonomyChange} disabled={isCreating} compact />
        </AccordionDetails>
      </Accordion>
      <Accordion sx={{ mt: 1 }} disableGutters elevation={0} variant="outlined">
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            Set compute cost rates (optional)
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          <CostingEditor value={costing} onChange={onCostingChange} disabled={isCreating} />
        </AccordionDetails>
      </Accordion>
    </FormDialog>
  );
};

export default ProjectFormDialog;
