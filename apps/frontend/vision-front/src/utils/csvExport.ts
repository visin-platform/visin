import { Training } from '../types';
import { formatDuration } from './dateUtils';

/** The full timestamp a spreadsheet row gets: DD.MM.YYYY HH:mm:ss, which the on-screen formats leave out. */
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear();
  const time = date.toLocaleTimeString('en-GB', { 
    hour: '2-digit', 
    minute: '2-digit', 
    second: '2-digit',
    hour12: false 
  });
  return `${day}.${month}.${year} ${time}`;
};

/**
 * One CSV field, always quoted. A quote inside it is doubled, or a run called `My "best" run` ends the
 * field early and shifts every column after it. Text a spreadsheet would run as a formula (a name that
 * starts with `=`, `+`, `-` or `@`) gets a leading apostrophe, which shows it as plain text.
 */
export const csvField = (value: unknown): string => {
  const text = String(value ?? '');
  const inert = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${inert.replace(/"/g, '""')}"`;
};

export const exportTrainingsToCSV = (trainings: Training[]) => {
  const headers = [
    'Name',
    'Description',
    'Status',
    'Time',
    'CPU Cost',
    'GPU Cost',
    'Total Cost',
    'Currency',
    'Created',
    'Updated',
    'Tags'
  ];

  const csvData = trainings.map(training => [
    training.name,
    training.description || '',
    training.status,
    training.metrics ? formatDuration(training.metrics.totalTime) : '',
    // Left empty, not zero, for a project that has not priced its hardware: the API sends no cost for it.
    training.metrics?.cpuCost?.toFixed(3) ?? '',
    training.metrics?.gpuCost?.toFixed(3) ?? '',
    training.metrics?.totalCost?.toFixed(3) ?? '',
    // The project's own currency: the costs above are numbers in it, never assumed to be euros.
    training.metrics?.currency ?? '',
    formatDate(training.createdAt),
    formatDate(training.updatedAt),
    training.tags ? training.tags.join('; ') : ''
  ]);

  // Combine headers and data
  const csvContent = [headers, ...csvData]
    .map(row => row.map(csvField).join(','))
    .join('\n');

  // Create and download the file
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `trainings_export_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};