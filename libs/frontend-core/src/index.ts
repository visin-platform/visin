// @visin/frontend-core - Shared frontend auth/API-client logic for Visin frontends

export { createApiClient, ApiError, unwrap } from './apiClient';
export { createApiKeyService } from './apiKeys';
export type { ApiKey, CreateApiKeyRequest, CreatedApiKey } from './apiKeys';
export { usePageTitle } from './hooks/usePageTitle';
export { ObservabilityGate, ObservabilityPageViews } from './components/Observability';
export { clearVisits, readVisits, recordVisit, useRecentVisits, useTrackVisit } from './recentVisits';
export type { Visit, VisitKind } from './recentVisits';
export type { ApiClientOptions, ApiRequestOptions, ApiClient, ApiResponse } from './apiClient';

export { Loader } from './components/Loader';
export type { LoaderProps } from './components/Loader';
export { ErrorPage } from './components/ErrorPage';
export type { ErrorPageProps } from './components/ErrorPage';
export { AppLayout, useBarBack } from './components/AppLayout';
export { Markdown, MAX_MARKDOWN_LENGTH } from './components/Markdown';
export type {
  AppLayoutProps,
  AppLayoutCenterTab,
  AppLayoutNavGroup,
  AppLayoutNavItem,
  AppLayoutInternalNavItem,
  AppLayoutExternalNavItem,
  AppLayoutRecent,
  AppLayoutSiteLink,
  AppLayoutUser
} from './components/AppLayout';
export {
  PageHeader,
  Panel,
  ListRow,
  RowIcon,
  SectionHeading,
  EmptyState,
  ResponsiveActions,
  ConfirmDialog,
  ListSkeleton,
  TAB_BAR_HEIGHT,
  useCompactLayout,
  useKeyboardAwareHeight
} from './components/Page';
export type {
  PageHeaderProps,
  PageAction,
  PanelProps,
  ListRowProps,
  SectionHeadingProps,
  EmptyStateProps,
  ResponsiveAction,
  ResponsiveActionsProps,
  ConfirmDialogProps,
  ListSkeletonProps
} from './components/Page';
export {
  createVisinTheme,
  visinTheme,
  VISIN_COLORS,
  COLOR_SCHEME_ATTRIBUTE,
  COLOR_MODE_STORAGE_KEY,
  COLOR_SCHEME_STORAGE_KEY,
  brand,
  schemes,
  ink,
  surface,
  pageBackground,
  glass,
  glassInteractive,
  liftOnHover,
  raisedShadow,
  mainAction,
  chrome,
  onImage,
  tint,
  livePalette,
  chartSeries
} from './theme';
export type { ColorSchemeName } from './theme';
export {
  VisinThemeProvider,
  ColorModeSetting,
  COLOR_MODE_OPTIONS,
  useThemeColorMeta,
  useActivePalette,
  useChartColors
} from './components/ColorMode';
export type { VisinThemeProviderProps, ColorMode, ColorModeSettingProps, ChartColors } from './components/ColorMode';
export {
  OwnerPicker,
  VisibilitySwitch,
  OwnerChip,
  TransferOwnershipDialog,
  transferTargets,
  ownerLabel
} from './components/Ownership';
export type {
  OwnerPickerProps,
  VisibilitySwitchProps,
  OwnerChipProps,
  TransferOwnershipDialogProps,
  OwnerRef,
  OwnerGroup,
  OwnerRole,
  Visibility
} from './components/Ownership';
export { createVisinNavigation } from './navigation';
export type { VisinApp, VisinAppUrls, VisinNavigation, VisinNavigationOptions } from './navigation';
export { createProtectedRoute } from './components/ProtectedRoute';
export type { ProtectedRouteProps, ProtectedRouteAuth } from './components/ProtectedRoute';
export { createLoginRedirect } from './components/LoginRedirect';
export type { LoginRedirectAuth, LoginRedirectOptions } from './components/LoginRedirect';

export { createAuthService } from './auth/authService';
export type { AuthService, AuthServiceOptions, AuthUser, AuthCheckResult } from './auth/authService';
export { createAuthContext } from './auth/AuthProvider';
export type { AuthContextValue } from './auth/AuthProvider';

export { createConfigProvider } from './config/createConfigProvider';
export type { CreateConfigProviderOptions } from './config/createConfigProvider';

export { ShareButton } from './components/ShareButton';
export { VerificationMark } from './components/VerificationMark';

export { AVATAR_SIZE, MAX_SOURCE_BYTES, AvatarError, resizeToAvatar } from './profile/resizeImage';
export { logError } from './logError';
export { errorMessage } from './errorMessage';
export { QueryState } from './components/QueryState';
export type { QueryStateProps } from './components/QueryState';
export { ToastHost, showToast, useToast } from './components/Toast';
export type { ToastSeverity } from './components/Toast';
