import { QueryClient } from '@tanstack/react-query';

/**
 * The single query cache of the app. Exported so code outside React (e.g. the assistant actions)
 * can tell the screens that the records changed.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 1,
    },
  },
});
