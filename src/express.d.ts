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
    headersSent?: boolean;
    writeHead(statusCode: number, headers?: Record<string, string>): void;
    write(data: Uint8Array): unknown;
    end(data?: string | Uint8Array): unknown;
    on?(event: string, listener: () => void): unknown;
}
type NextFunction = (err?: unknown) => void;
export declare function docly(options?: DoclyOptions): (req: IncomingMessage, res: ServerResponse, next?: NextFunction) => Promise<void>;
export default docly;
