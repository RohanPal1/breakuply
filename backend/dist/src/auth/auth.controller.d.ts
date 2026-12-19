import { AuthService } from './auth.service';
declare class RegisterDto {
    email: string;
    password: string;
    displayName: string;
    isAdultVerified: boolean;
}
declare class LoginDto {
    email: string;
    password: string;
}
declare class ForgotPasswordDto {
    email: string;
}
declare class ResetPasswordDto {
    email: string;
    code: string;
    newPassword: string;
}
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(dto: RegisterDto): Promise<{
        requiresVerification: boolean;
        email: string | null;
        message: string;
    }>;
    login(dto: LoginDto): Promise<{
        accessToken: string;
        user: {
            id: string;
            email: string | null;
            displayName: string | undefined;
        };
    }>;
    verifyEmail(body: {
        email: string;
        code: string;
    }): Promise<{
        accessToken: string;
        user: {
            id: string;
            email: string | null;
            displayName: string | undefined;
        };
    }>;
    sendLoginOtp(dto: ForgotPasswordDto): Promise<{
        message: string;
    }>;
    forgotPassword(dto: ForgotPasswordDto): Promise<{
        message: string;
    }>;
    resetPassword(dto: ResetPasswordDto): Promise<{
        message: string;
    }>;
    deleteAccount(req: {
        user: {
            userId: string;
        };
    }): Promise<{
        deleted: boolean;
    }>;
}
export {};
