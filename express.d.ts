import type { DoclyOptions } from "@docly/node";
interface IncomingMessage {
    url?: string;
    originalUrl?: string;
    baseUrl?: string;
    method?: string;
    protocol?: string;
    headers: Record<string, string | string[] | undefined>;
    socket?: {
        encrypted?: boolean;
    };
}
interface ServerResponse {
    writeHead(statusCode: number, headers?: Record<string, string>): void;
    end(data?: string | Buffer): void;
}
type NextFunction = (err?: unknown) => void;
export declare function docly(options?: DoclyOptions): (req: IncomingMessage, res: ServerResponse, next?: NextFunction) => void;
export default docly;
//# sourceMappingURL=index.d.ts.map