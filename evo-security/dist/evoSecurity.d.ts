import { NextFunction, Request, Response } from 'express';
import { EvoSecurityOptions } from './types/security.types';
export declare class EvoSecurity {
    private riskEngine;
    private policyEngine;
    private responseController;
    private options;
    constructor(options: EvoSecurityOptions);
    middleware(): (req: Request, res: Response, next: NextFunction) => void;
    private extractToken;
}
