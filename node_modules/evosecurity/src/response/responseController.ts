import { Response, Request, NextFunction } from 'express';
import { PolicyDecision, PolicyAction } from '../policy/policyEngine';

export class ResponseController {

    public handle(decision: PolicyDecision, req: Request, res: Response, next: NextFunction) {
        const { action, metadata } = decision;

        // Attach security context to request for downstream use (e.g. logging)
        (req as any).evoSecurity = metadata;

        switch (action) {
            case PolicyAction.BLOCK:
                // Hard block
                res.status(403).json({
                    error: 'Access Denied',
                    message: 'Security policy violation detected.',
                    requestId: metadata.requestId,
                    riskLevel: metadata.level,
                    reasons: process.env.NODE_ENV === 'development' ? metadata.reasons : undefined
                });
                return; // Do not call next()

            case PolicyAction.LOG:
                // Soft block / Alerting
                // Real implementation would log to a file or external service
                if (metadata.reasons.length > 0) {
                    console.warn(`[EvoSecurity] Risk Detected [${metadata.level}] for req ${metadata.requestId}:`, metadata.reasons);
                }
                next();
                break;

            case PolicyAction.ALLOW:
            default:
                next();
                break;
        }
    }
}
