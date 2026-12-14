import { useState } from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { expect, it } from 'vitest';
import { SectionTabs } from './SectionTabs';
import { expectNoAxeViolations } from '../../testing';

function Example({ label }: { label: string }) {
  const [value, setValue] = useState('summary');
  return (
    <SectionTabs
      label={label}
      value={value}
      onChange={setValue}
      toolbar={label === 'First report' ? <button type="button">Copy report</button> : undefined}
      sections={[
        { value: 'summary', label: 'Summary', content: 'Summary content' },
        { value: 'data', label: 'Data', content: 'Data content' }
      ]}
    />
  );
}

it('links each tab to its own panel even when multiple tab sets are mounted', async () => {
  const { container } = render(
    <>
      <Example label="First report" />
      <Example label="Second report" />
    </>
  );
  const first = within(screen.getByRole('tablist', { name: 'First report' }));
  const second = within(screen.getByRole('tablist', { name: 'Second report' }));
  const tab = first.getByRole('tab', { name: 'Data' });
  fireEvent.click(tab);
  expect(tab).toHaveAttribute('aria-selected', 'true');
  expect(second.getByRole('tab', { name: 'Summary' })).toHaveAttribute('aria-selected', 'true');
  const panel = screen.getByRole('tabpanel', { name: 'Data' });
  expect(panel.id).toBe(tab.getAttribute('aria-controls'));
  expect(panel).toHaveTextContent('Data content');
  expect(screen.getByRole('button', { name: 'Copy report' })).toBeVisible();
  expect(first.queryByRole('button', { name: 'Copy report' })).not.toBeInTheDocument();
  await expectNoAxeViolations(container);
});
