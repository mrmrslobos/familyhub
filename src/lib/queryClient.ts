import { QueryClient } from '@tanstack/react-query';

// Export a shared QueryClient instance. Use this import in your service
// modules if you want to prefetch or invalidate queries outside of
// React components.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      refetchOnWindowFocus: true,
    },
  },
});

export default queryClient;