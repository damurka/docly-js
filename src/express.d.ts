import type { DoclyOptions } from "./index.js";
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
    end(data?: string | Uint8Array): void;
}
type NextFunction = (err?: unknown) => void;
export declare function docly(options?: DoclyOptions): (req: IncomingMessage, res: ServerResponse, next?: NextFunction) => void;
export default docly;
