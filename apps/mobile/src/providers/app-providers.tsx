import { QueryClientProvider } from '@tanstack/react-query';
import { useState, type PropsWithChildren } from 'react';

import { createQueryClient } from '@/lib/query/query-client';
import { useAppStateFocus } from '@/lib/query/use-app-state-focus';

export function AppProviders({ children }: PropsWithChildren) {
  // One client per app lifetime (lazy initializer: not recreated on re-render).
  const [queryClient] = useState(createQueryClient);
  useAppStateFocus();

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
