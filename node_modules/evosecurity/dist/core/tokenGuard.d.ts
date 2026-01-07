import { SecurityContext } from '../types/security.types';
export declare class TokenGuard {
    private usedTokens;
    private readonly REPLAY_WINDOW_MS;
    constructor();
    validate(context: SecurityContext): string[];
    private cleanup;
}
