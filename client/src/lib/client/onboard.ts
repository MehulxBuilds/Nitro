import { OnboardPayload } from '@/types/onboard';
import authAxios from '../axios';
import { BaseResponse } from '@/types/auth';

export const onboardApi = (payload: OnboardPayload) =>
    authAxios.post<BaseResponse>('/onboard', payload).then((r) => r.data);