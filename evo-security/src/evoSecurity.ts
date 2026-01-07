import { NextFunction, Request, Response } from 'express';
import { RiskEngine } from './core/riskEngine';
import { PolicyEngine } from './policy/policyEngine';
import { ResponseController } from './response/responseController';
import { EvoSecurityOptions, SecurityContext } from './types/security.types';

export class EvoSecurity {
    private riskEngine: RiskEngine;
    private policyEngine: PolicyEngine;
    private responseController: ResponseController;
    private options: EvoSecurityOptions;

    constructor(options: EvoSecurityOptions) {
        this.options = options;
        this.riskEngine = new RiskEngine(options.policy);
        this.policyEngine = new PolicyEngine(options.policy);
        this.responseController = new ResponseController();
    }

    public middleware() {
        return (req: Request, res: Response, next: NextFunction) => {
            // 1. Build Security Context
            const context: SecurityContext = {
                ip: req.ip || req.socket.remoteAddress || 'unknown',
                method: req.method,
                path: req.path,
                headers: req.headers,
                token: this.extractToken(req),
                timestamp: Date.now()
            };

            // 2. Risk Analysis
            const riskResult = this.riskEngine.evaluate(context);

            // 3. Policy Decision
            const decision = this.policyEngine.decide(riskResult);

            // 4. Response Control
            this.responseController.handle(decision, req, res, next);
        };
    }

    private extractToken(req: Request): string | undefined {
        // Standard Bearer token extraction
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            return authHeader.split(' ')[1];
        }
        // Could support other methods via config
        return undefined;
    }
}
