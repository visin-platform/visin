import { useId, type ReactNode } from 'react';
import { Box, Tab, Tabs, type BoxProps, type TabsProps } from '@mui/material';

export interface SectionTabsProps<Value extends string> {
  label: string;
  value: Value;
  onChange: (value: Value) => void;
  sections: ReadonlyArray<{ value: Value; label: string; content: ReactNode }>;
  tabsSx?: TabsProps['sx'];
  /** Renders controls such as Copy alongside the tab list. */
  toolbar?: ReactNode;
  toolbarSx?: BoxProps['sx'];
}

export function SectionTabs<Value extends string>({
  label,
  value,
  onChange,
  sections,
  tabsSx,
  toolbar,
  toolbarSx
}: SectionTabsProps<Value>) {
  const id = useId();
  const tabs = (
    <Tabs value={value} onChange={(_, next: Value) => onChange(next)} aria-label={label} sx={tabsSx}>
      {sections.map((section, index) => (
        <Tab
          key={section.value}
          value={section.value}
          label={section.label}
          id={`${id}-tab-${index}`}
          aria-controls={`${id}-panel-${index}`}
        />
      ))}
    </Tabs>
  );
  return (
    <>
      {toolbar ? (
        <Box sx={toolbarSx}>
          {tabs}
          {toolbar}
        </Box>
      ) : (
        tabs
      )}
      {sections.map((section, index) => (
        <Box
          key={section.value}
          role="tabpanel"
          id={`${id}-panel-${index}`}
          aria-labelledby={`${id}-tab-${index}`}
          hidden={section.value !== value}
          tabIndex={0}
        >
          {section.value === value && section.content}
        </Box>
      ))}
    </>
  );
}
