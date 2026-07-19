import { CreatePayment, CreatePaymentResponse, WalletGetResponse } from '@/types/payments';
import authAxios from '../axios';

export const topUpApi = (payload: CreatePayment) =>
    authAxios.post<CreatePaymentResponse>('/payments/topup', payload).then((r) => r.data);

export const usersWalletApi = () =>
    authAxios.get<WalletGetResponse>('/payments/wallet').then((r) => r.data);