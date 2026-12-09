import { createConfigProvider, VisinThemeProvider } from '@visin/frontend-core';

export interface AppConfig {
  AUTH_PUBLIC_URL?: string;
  AUTH_FRONT_URL?: string;
  VISION_FRONT_URL?: string;
  LABEL_FRONT_URL?: string;
  GROUP_PUBLIC_URL?: string;
  /** mcp-service's public address, shown to people connecting an assistant. */
  MCP_PUBLIC_URL?: string;
  /** assistant-service, where the analyst's settings live. Unset, Account has no Analyst section. */
  ASSISTANT_PUBLIC_URL?: string;
}

function createDevConfig(): AppConfig {
  return {
    AUTH_PUBLIC_URL: import.meta.env.VITE_AUTH_PUBLIC_URL,
    AUTH_FRONT_URL: import.meta.env.VITE_AUTH_FRONT_URL,
    VISION_FRONT_URL: import.meta.env.VITE_VISION_FRONT_URL,
    LABEL_FRONT_URL: import.meta.env.VITE_LABEL_FRONT_URL,
    GROUP_PUBLIC_URL: import.meta.env.VITE_GROUP_PUBLIC_URL,
    MCP_PUBLIC_URL: import.meta.env.VITE_MCP_PUBLIC_URL,
    ASSISTANT_PUBLIC_URL: import.meta.env.VITE_ASSISTANT_PUBLIC_URL
  };
}

export const { ConfigProvider, ConfigContext, useConfig, getGlobalConfig } = createConfigProvider<AppConfig>({
  createDevConfig,
  isDev: import.meta.env.DEV,
  // This app's own config.json, even when shell-front's page is the one running it.
  configUrl: new URL(/* @vite-ignore */ '/config.json', import.meta.url).href,
  // The one Visin theme and light/dark switch, so crossing apps inside the shell never changes the look.
  renderChildren: (children) => <VisinThemeProvider>{children}</VisinThemeProvider>
});
