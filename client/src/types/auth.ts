export interface User {
    id: string;
    name: string;
    email?: string;
    image: string | null;
    emailVerified: boolean;
    role: string;
    username?: string;
    createdAt?: string;
}

export interface AuthResponse {
    success: boolean;
    message: string;
    token: string;
    user: User;
}

export interface ProfileResponse {
    success: boolean;
    user: User;
}

export interface BaseResponse {
    success: boolean,
    message: string
}
export interface LoginPayload {
    email: string;
    password: string;
}

export interface RegisterPayload {
    email: string;
    name: string;
    password: string;
}

export interface CheckUsernameResponse {
    success: boolean;
    message: string;
    username?: string;
}