import { apiClient } from '@/lib/api-client';
import { unwrapData } from '@/lib/utils';
import type { ApiSuccessResponse, TimeSlotPreference, User } from '@/types';

export interface UpdateProfilePayload {
  name?: string;
  phone?: string;
  preferredTimeSlot?: TimeSlotPreference;
  defaultDeliveryNotes?: string;
}

export const profileApi = {
  async update(payload: UpdateProfilePayload): Promise<User> {
    const res = await apiClient.put<ApiSuccessResponse<User>>('/api/users/profile', payload);
    return unwrapData<User>(res);
  },
};
