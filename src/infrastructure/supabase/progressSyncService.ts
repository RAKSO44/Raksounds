import type { IProgressSyncService } from '@/domain/sync';

import { apiClient } from './client';
import { SupabaseProgressSyncService } from './SupabaseProgressSyncService';

export const progressSyncService: IProgressSyncService = new SupabaseProgressSyncService(apiClient);
