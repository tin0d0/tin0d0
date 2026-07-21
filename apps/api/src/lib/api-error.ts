import { HTTPException } from 'hono/http-exception';
import type { ContentfulStatusCode } from 'hono/utils/http-status';

export class ApiError extends HTTPException {
    public readonly code: string;
    public readonly isOperational: boolean;

    private constructor(
        status: ContentfulStatusCode,
        code: string,
        isOperational: boolean,
    ) {
        super(status, { message: code });
        this.code = code;
        this.isOperational = isOperational;
    }

    static badRequest = (code: string) => new ApiError(400, code, true);
    static unauthorized = (code: string) => new ApiError(401, code, true);
    static forbidden = (code: string) => new ApiError(403, code, true);
    static notFound = (code: string) => new ApiError(404, code, true);
    static conflict = (code: string) => new ApiError(409, code, true);
    static tooMany = (code: string) => new ApiError(429, code, true);
    static internal = (code: string) => new ApiError(500, code, false);
}
