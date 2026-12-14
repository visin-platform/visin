import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { Markdown, MAX_MARKDOWN_LENGTH } from './Markdown';
import { expectNoAxeViolations } from '../../testing';

const renderMarkdown = (source: string) => render(<Markdown>{source}</Markdown>);

describe('Markdown', () => {
  it('shows headings one level down, since the page has its own title', () => {
    renderMarkdown('# Results\n\n## Setup\n\n###### Deep');

    expect(screen.getByRole('heading', { level: 2, name: 'Results' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Setup' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 6, name: 'Deep' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
  });

  it('shows paragraphs with emphasis, strong, strikethrough and inline code', () => {
    const { container } = renderMarkdown('A **bold** and *italic* and ~~gone~~ word with `code`.');

    expect(container.querySelector('strong')).toHaveTextContent('bold');
    expect(container.querySelector('em')).toHaveTextContent('italic');
    expect(container.querySelector('del')).toHaveTextContent('gone');
    expect(container.querySelector('code')).toHaveTextContent('code');
  });

  it('keeps a hard line break inside a paragraph', () => {
    const { container } = renderMarkdown('first line  \nsecond line');

    expect(container.querySelector('br')).toBeInTheDocument();
    expect(container).toHaveTextContent('first linesecond line');
  });

  it('shows a fenced code block as it is, without reading Markdown in it', () => {
    const { container } = renderMarkdown('```python\nprint("**not bold**")\n```');

    const block = container.querySelector('pre')!;
    expect(block).toHaveTextContent('print("**not bold**")');
    expect(block.querySelector('strong')).toBeNull();
    // Reachable by keyboard: a long line scrolls.
    expect(block).toHaveAttribute('tabindex', '0');
  });

  it('shows lists, numbered ones from their first number, with lists inside them', () => {
    const { container } = renderMarkdown('- a\n  - nested\n- b\n\n3. three\n4. four');

    const lists = container.querySelectorAll('ul, ol');
    expect(lists).toHaveLength(3);
    expect(within(container.querySelector('ul')!).getAllByRole('listitem')).toHaveLength(3);
    expect(container.querySelector('ol')).toHaveAttribute('start', '3');
    expect(container.querySelector('ul ul')).toHaveTextContent('nested');
  });

  it('shows a quote and a rule', () => {
    const { container } = renderMarkdown('> quoted\n\n---');

    expect(container.querySelector('blockquote')).toHaveTextContent('quoted');
    expect(container.querySelector('hr')).toBeInTheDocument();
  });

  it('shows a table with its header, its rows and its alignment', () => {
    renderMarkdown('| Model | mIoU |\n| :-- | --: |\n| a | 0.8 |\n| b | 0.7 |');

    expect(screen.getByRole('columnheader', { name: 'Model' })).toHaveStyle({ textAlign: 'left' });
    expect(screen.getByRole('columnheader', { name: 'mIoU' })).toHaveStyle({ textAlign: 'right' });
    expect(screen.getAllByRole('row')).toHaveLength(3);
    expect(screen.getByRole('cell', { name: '0.8' })).toHaveStyle({ textAlign: 'right' });
  });

  it('leaves a table column without alignment alone', () => {
    renderMarkdown('| a |\n| --- |\n| x |');

    expect(screen.getByRole('cell', { name: 'x' }).getAttribute('style')).toBeNull();
  });

  describe('links', () => {
    it('opens a web address in a new tab without a referrer, an opener or an endorsement', () => {
      renderMarkdown('[docs](https://example.test/docs) and https://example.test/bare and <mailto:a@example.test>');

      for (const name of ['docs', 'https://example.test/bare', 'mailto:a@example.test']) {
        const link = screen.getByRole('link', { name });
        expect(link).toHaveAttribute('target', '_blank');
        expect(link.getAttribute('rel')).toBe('noopener noreferrer nofollow ugc');
      }
    });

    it('keeps an in-page anchor and an app path in the same tab', () => {
      renderMarkdown('[up](#top) and [project](/projects/p1)');

      expect(screen.getByRole('link', { name: 'up' })).toHaveAttribute('href', '#top');
      expect(screen.getByRole('link', { name: 'up' })).not.toHaveAttribute('target');
      expect(screen.getByRole('link', { name: 'project' })).toHaveAttribute('href', '/projects/p1');
    });

    it('makes no link of a javascript: or data: address, and keeps its words', () => {
      const { container } = renderMarkdown('[click me](javascript:alert(1)) and [data](data:text/html,x)');

      expect(container.querySelector('a')).toBeNull();
      expect(container).toHaveTextContent('click me and data');
    });
  });

  describe('what a stranger could try', () => {
    it('shows raw HTML as the text it is: nothing is created from it', () => {
      const { container } = renderMarkdown(
        '<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>\n\n<a href="javascript:alert(1)">x</a>'
      );

      expect(container.querySelector('script, img, a')).toBeNull();
      expect(container).toHaveTextContent('<script>alert(1)</script>');
      expect(container).toHaveTextContent('<img src=x onerror=alert(1)>');
    });

    it('never loads an image: it shows its words and a link', () => {
      const { container } = renderMarkdown(
        '![a tracking pixel](https://tracker.test/p.png) ![bad](javascript:alert(1))'
      );

      expect(container.querySelector('img')).toBeNull();
      expect(screen.getByRole('link', { name: 'a tracking pixel (image)' })).toHaveAttribute(
        'href',
        'https://tracker.test/p.png'
      );
      expect(container).toHaveTextContent('bad');
    });

    it('shows no more than the limit, so one cannot hand every visitor a book', () => {
      renderMarkdown(`${'word '.repeat(MAX_MARKDOWN_LENGTH)}THE END`);

      expect(screen.queryByText(/THE END/)).not.toBeInTheDocument();
    });
  });

  it('shows nothing for nothing', () => {
    const { container } = renderMarkdown('');

    expect(container.textContent).toBe('');
  });

  it('shows what it was given again when the text changes', () => {
    const { container, rerender } = renderMarkdown('first');
    rerender(<Markdown>second</Markdown>);

    expect(container).toHaveTextContent('second');
    expect(container).not.toHaveTextContent('first');
  });
});

describe('Markdown code blocks', () => {
  it('copies the code as written, and says so', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    renderMarkdown('```latex\n\\begin{table}\n  x\n```');
    fireEvent.click(screen.getByRole('button', { name: 'Copy code' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument());
    expect(writeText).toHaveBeenCalledWith('\\begin{table}\n  x');
  });

  it('stays quiet where the browser refuses the clipboard', async () => {
    Object.assign(navigator, { clipboard: { writeText: vi.fn().mockRejectedValue(new Error('denied')) } });
    renderMarkdown('```\nx\n```');
    fireEvent.click(screen.getByRole('button', { name: 'Copy code' }));
    await waitFor(() => expect(navigator.clipboard.writeText).toHaveBeenCalled());
    expect(screen.getByRole('button', { name: 'Copy code' })).toBeInTheDocument();
  });
});

describe('Markdown tables', () => {
  it('copies a table as tab-separated cells, header first, without the marks', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    renderMarkdown('| Model | mIoU |\n| :-- | --: |\n| **a** | 0.8 |\n| [b](https://example.test) | `0.7` |');
    fireEvent.click(screen.getByRole('button', { name: 'Copy table' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument());
    expect(writeText).toHaveBeenCalledWith('Model\tmIoU\na\t0.8\nb\t0.7');
  });

  it('gives each table its own button, and stays quiet where the browser refuses the clipboard', async () => {
    Object.assign(navigator, { clipboard: { writeText: vi.fn().mockRejectedValue(new Error('denied')) } });
    renderMarkdown('| a |\n| - |\n| 1 |\n\ntext\n\n| b |\n| - |\n| 2 |');
    const buttons = screen.getAllByRole('button', { name: 'Copy table' });
    expect(buttons).toHaveLength(2);
    fireEvent.click(buttons[1]);
    await waitFor(() => expect(navigator.clipboard.writeText).toHaveBeenCalledWith('b\n2'));
    expect(screen.getAllByRole('button', { name: 'Copy table' })).toHaveLength(2);
  });

  it('goes back to saying Copy table once the check mark has been shown', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      Object.assign(navigator, { clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } });
      renderMarkdown('| a |\n| - |\n| 1 |');
      fireEvent.click(screen.getByRole('button', { name: 'Copy table' }));
      await waitFor(() => expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument());
      await act(async () => {
        await vi.advanceTimersByTimeAsync(2100);
      });
      expect(screen.getByRole('button', { name: 'Copy table' })).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it('has no button on anything that is not a table', () => {
    renderMarkdown('Just a paragraph with a | pipe.');
    expect(screen.queryByRole('button', { name: 'Copy table' })).toBeNull();
  });
});

it('has no accessibility violations with headings, links, a list, code and a table', async () => {
  const { container } = renderMarkdown(
    '# Title\n\nA [link](https://example.test).\n\n- one\n- two\n\n```ts\nconst a = 1;\n```\n\n| a | b |\n| - | - |\n| 1 | 2 |'
  );
  await expectNoAxeViolations(container);
});
