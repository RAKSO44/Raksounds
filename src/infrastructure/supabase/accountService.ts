import type { IAccountService } from '@/domain/account';

import { apiClient } from './client';
import { SupabaseAccountService } from './SupabaseAccountService';

export const accountService: IAccountService = new SupabaseAccountService(apiClient);
