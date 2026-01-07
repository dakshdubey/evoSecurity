import { Response, Request, NextFunction } from 'express';
import { PolicyDecision } from '../policy/policyEngine';
export declare class ResponseController {
    handle(decision: PolicyDecision, req: Request, res: Response, next: NextFunction): void;
}
