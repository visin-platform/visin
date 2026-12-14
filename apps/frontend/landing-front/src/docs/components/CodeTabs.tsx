import { Children, Fragment, isValidElement, useRef, type ReactElement, type ReactNode } from 'react';
import { Box } from '@mui/material';
import { SectionTabs } from '@visin/frontend-core';
import CopyButton from './CopyButton';
import type { CodeBlockProps } from './CodeBlock';
import { codeFrameSx, codeHeaderSx } from './codeFrame';
import { InCodeTabsContext, languageLabel, useCodeLanguage } from '../codeLanguage';

interface CodeTabsProps {
  /** Fenced code blocks, one per language. A block's `title` names its tab. */
  children: ReactNode;
}

/** The code blocks among the children. The build wraps each highlighted block in a fragment, so look inside those. */
function codeBlocksIn(children: ReactNode): ReactElement<CodeBlockProps>[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement<{ children?: ReactNode }>(child)) return [];
    if (child.type === Fragment) return codeBlocksIn(child.props.children);
    return [child as ReactElement<CodeBlockProps>];
  });
}

/** The same example in several languages. The reader's pick holds on every page. */
export default function CodeTabs({ children }: CodeTabsProps) {
  const panel = useRef<HTMLDivElement>(null);
  const { language, setLanguage } = useCodeLanguage();

  const blocks = codeBlocksIn(children);
  const languages = blocks.map((block) => block.props['data-language'] ?? '');
  const selected = Math.max(0, languages.indexOf(language ?? ''));
  if (blocks.length === 0) return null;

  return (
    <Box sx={codeFrameSx}>
      <SectionTabs
        value={String(selected)}
        onChange={(index) => setLanguage(languages[Number(index)])}
        label="Code language"
        toolbar={<CopyButton target={panel} />}
        toolbarSx={{ ...codeHeaderSx, pl: 0.5 }}
        tabsSx={{
          minHeight: 40,
          minWidth: 0,
          '& .MuiTabs-indicator': { bgcolor: 'primary.light' },
          '& .MuiTab-root': {
            minHeight: 40,
            minWidth: 0,
            px: 1.5,
            textTransform: 'none',
            fontFamily: 'inherit',
            fontSize: '0.8rem',
            color: 'rgba(255,255,255,0.64)'
          },
          '& .MuiTab-root.Mui-selected': { color: '#fff' }
        }}
        sections={blocks.map((block, index) => ({
          value: String(index),
          label: block.props['data-title'] ?? languageLabel(block.props['data-language']),
          content: (
            <InCodeTabsContext.Provider value={true}>
              <div ref={panel}>{block}</div>
            </InCodeTabsContext.Provider>
          )
        }))}
      />
    </Box>
  );
}
