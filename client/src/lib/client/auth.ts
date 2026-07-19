import type {
    AuthResponse,
    LoginPayload,
    RegisterPayload,
    ProfileResponse,
    BaseResponse,
    CheckUsernameResponse,
} from '@/types/auth';

import authAxios from '../axios';

export const loginApi = (payload: LoginPayload) =>
    authAxios.post<AuthResponse>('/auth/login', payload).then((r) => r.data);

export const registerApi = (payload: RegisterPayload) =>
    authAxios.post<AuthResponse>('/auth/register', payload).then((r) => r.data);

export const logoutApi = () =>
    authAxios.post<BaseResponse>('/auth/logout').then((r) => r.data);

export const getProfileApi = () =>
    authAxios.get<ProfileResponse>('/auth/me').then((r) => r.data);

export const getProfileUpdateApi = () =>
    authAxios.put<ProfileResponse>('/auth/profile').then((r) => r.data);

export const checkUsernameApi = (username: string) =>
    authAxios.post<CheckUsernameResponse>('/user/username/check', { username }).then((r) => r.data);