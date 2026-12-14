import React, { useEffect, useState } from 'react';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import { Alert, Box, Button, Chip, Container, MenuItem, PaginationItem, TextField, Typography } from '@mui/material';
import { Add as AddIcon, Article as ArticleIcon } from '@mui/icons-material';
import {
  EmptyState,
  FilterBar,
  Loader,
  PageHeader,
  ResultsPagination,
  SearchField,
  usePageTitle
} from '@visin/frontend-core';
import PaperListItem from '../components/papers/PaperListItem';
import { useAuth } from '../contexts/AuthContext';
import type { PaperCard } from '../types/paper';
import {
  useAnswerAuthorship,
  useAuthorshipRequests,
  useMyPapers,
  usePublicPaperList,
  useRestorePaper
} from '../queries/usePapers';

const PAGE_SIZE = 12;

/** Papers the signed-in person is named on, which wait for their answer before the paper shows on their page. */
const AuthorshipRequests: React.FC<{ userId: string }> = ({ userId }) => {
  const requests = useAuthorshipRequests(userId);
  const answer = useAnswerAuthorship();
  if (!requests.data?.length) return null;
  return (
    <Alert severity="info" sx={{ mb: 3 }} icon={false}>
      <Typography sx={{ fontWeight: 600, mb: 1 }}>Is this you?</Typography>
      <Box sx={{ display: 'grid', gap: 1.5 }}>
        {requests.data.map((paper) => {
          const as = paper.authors.find((author) => author.user?.id === userId)?.name;
          return (
            <Box key={paper.id} sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
              <Typography variant="body2" sx={{ flex: 1, minWidth: 220 }}>
                <strong>{paper.title}</strong> lists {as ? <>“{as}”</> : 'an author'} as your account.
              </Typography>
              <Button
                size="small"
                variant="contained"
                disabled={answer.isPending}
                onClick={() => answer.mutate({ id: paper.id, linked: true })}
              >
                That’s me
              </Button>
              <Button
                size="small"
                disabled={answer.isPending}
                onClick={() => answer.mutate({ id: paper.id, linked: false })}
              >
                Not me
              </Button>
            </Box>
          );
        })}
      </Box>
      {answer.isError && (
        <Alert severity="error" sx={{ mt: 1 }}>
          {answer.error instanceof Error ? answer.error.message : 'Could not save your answer'}
        </Alert>
      )}
    </Alert>
  );
};

const matches = (paper: PaperCard, words: string): boolean => {
  const haystack = [paper.title, paper.venue, ...paper.tags, ...paper.authors.map((author) => author.name)]
    .join(' ')
    .toLowerCase();
  return words
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
};

/**
 * Research papers that cite results recorded on Visin. Anyone can read the public ones, signed in or not; a signed-in
 * person also sees their own, drafts included, and the papers that name them as an author.
 */
const PapersPage: React.FC = () => {
  usePageTitle('Papers');
  const { user, isAuthenticated } = useAuth();
  const [params, setParams] = useSearchParams();
  const tab = isAuthenticated && params.get('tab') === 'yours' ? 'yours' : 'all';
  const trash = tab === 'yours' && params.get('scope') === 'trash';
  const q = params.get('q') ?? '';
  const sort = params.get('sort') === 'year' ? 'year' : 'created';
  const requestedPage = Number(params.get('page'));
  const page = Number.isSafeInteger(requestedPage) && requestedPage >= 1 ? requestedPage : 1;
  const [typed, setTyped] = useState(q);
  useEffect(() => setTyped(q), [q]);

  const nextParams = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value === null || value === '') next.delete(key);
      else next.set(key, value);
    }
    return next;
  };
  const update = (changes: Record<string, string | null>) => {
    const next = nextParams(changes);
    if (next.toString() !== params.toString()) setParams(next);
  };

  const everyone = usePublicPaperList(q, sort, page, PAGE_SIZE, tab === 'all');
  const mine = useMyPapers(user?.id, trash ? 'trash' : 'mine', tab === 'yours');
  const restore = useRestorePaper();

  const active = tab === 'all' ? everyone : mine;
  const papers = tab === 'all' ? (everyone.data?.papers ?? []) : (mine.data ?? []).filter((paper) => matches(paper, q));
  const pagination = tab === 'all' ? everyone.data?.pagination : undefined;
  const count = active.isSuccess ? (pagination?.total ?? papers.length) : undefined;

  let content: React.ReactNode;
  if (active.isLoading || (tab === 'all' && everyone.isPlaceholderData))
    content = <Loader message="Loading papers" fullHeight={false} />;
  else if (active.isError)
    content = (
      <Alert severity="error">{active.error instanceof Error ? active.error.message : 'Failed to load papers'}</Alert>
    );
  else if (papers.length === 0) {
    content = (
      <EmptyState
        icon={<ArticleIcon />}
        title={
          q
            ? 'No papers match your search'
            : trash
              ? 'The trash is empty'
              : tab === 'yours'
                ? 'You have no papers yet'
                : 'No papers yet'
        }
        description={
          q
            ? 'Try other words, an author’s name, or an arXiv id or DOI.'
            : 'Papers appear here once their authors add them. A paper points at the results on Visin its numbers come from.'
        }
      />
    );
  } else {
    content = (
      <Box sx={{ display: 'grid', gap: 2 }}>
        {papers.map((paper) => (
          <PaperListItem key={paper.id} paper={paper} onRestore={trash ? (id) => restore.mutate(id) : undefined} />
        ))}
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ pb: 4 }}>
      <PageHeader
        title="Papers"
        hideTitleOnPhone
        subtitle="Research whose results are recorded on Visin. Each paper links to the projects, runs and leaderboards its numbers come from."
        primaryAction={isAuthenticated ? { label: 'Add paper', icon: <AddIcon />, to: '/papers/new' } : undefined}
      />
      {isAuthenticated && user && <AuthorshipRequests userId={user.id} />}

      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center', mb: 2 }}>
        {isAuthenticated && (
          <Box role="group" aria-label="Show" sx={{ display: 'flex', gap: 1 }}>
            <Chip
              label="All papers"
              clickable
              color={tab === 'all' ? 'primary' : 'default'}
              variant={tab === 'all' ? 'filled' : 'outlined'}
              aria-pressed={tab === 'all'}
              onClick={() => update({ tab: null, scope: null, page: null })}
            />
            <Chip
              label="Yours"
              clickable
              color={tab === 'yours' ? 'primary' : 'default'}
              variant={tab === 'yours' ? 'filled' : 'outlined'}
              aria-pressed={tab === 'yours'}
              onClick={() => update({ tab: 'yours', page: null })}
            />
            {tab === 'yours' && (
              <Chip
                label="Trash"
                clickable
                color={trash ? 'primary' : 'default'}
                variant={trash ? 'filled' : 'outlined'}
                aria-pressed={trash}
                onClick={() => update({ scope: trash ? null : 'trash' })}
              />
            )}
          </Box>
        )}
        <FilterBar
          label="Find papers"
          onSubmit={(event) => {
            event.preventDefault();
            update({ q: typed.trim() || null, page: null });
          }}
        >
          <SearchField
            label="Search papers"
            value={typed}
            onChange={setTyped}
            placeholder="Search title, authors, tags, or an arXiv id or DOI"
            sx={{ flex: 1 }}
          />
          <Button type="submit" variant="contained">
            Search
          </Button>
          <Button
            type="button"
            onClick={() => {
              setTyped('');
              update({ q: null, sort: null, page: null });
            }}
          >
            Clear filters
          </Button>
          {tab === 'all' && (
            <TextField
              select
              size="small"
              label="Order"
              value={sort}
              onChange={(event) => update({ sort: event.target.value === 'year' ? 'year' : null, page: null })}
              sx={{ minWidth: 170 }}
            >
              <MenuItem value="created">Recently added</MenuItem>
              <MenuItem value="year">Publication year</MenuItem>
            </TextField>
          )}
        </FilterBar>
      </Box>

      <Typography role="status" variant="body2" color="text.secondary">
        {count === undefined ? '' : `${count} ${count === 1 ? 'paper' : 'papers'}`}
      </Typography>
      {content}
      {pagination && pagination.pages > 1 && (
        <ResultsPagination
          count={pagination.pages}
          page={Math.min(page, pagination.pages)}
          renderItem={(item) => {
            const search = nextParams({ page: item.page && item.page !== 1 ? String(item.page) : null }).toString();
            return <PaginationItem {...item} component={RouterLink} to={{ search: search ? `?${search}` : '' }} />;
          }}
          label="Paper pages"
        />
      )}
    </Container>
  );
};

export default PapersPage;
