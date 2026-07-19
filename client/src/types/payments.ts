export interface CreatePayment {
    amount: number
}

export interface WalletGetResponse {
    success: boolean,
    message: string,
    wallet: {
        id: string,
        balance: number
    }
};

export interface CreatePaymentResponse {
    success: boolean,
    message: string,
    paymentLink: string
}