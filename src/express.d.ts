import type { CreateAskOptions, DoclyOptions } from "./index.js";
interface IncomingMessage {
    url?: string;
    originalUrl?: string;
    baseUrl?: string;
    method?: string;
    protocol?: string;
    headers: Record<string, string | string[] | undefined>;
    socket?: {
        encrypted?: boolean;
        remoteAddress?: string;
    };
    /** Express's own, which follows its "trust proxy" setting. */
    ip?: string;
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
/** Answers readers' questions about docs that another app serves. `corpusUrl` is the full address of their `ai/corpus.json`. */
export declare function doclyAsk(corpusUrl: string, options: CreateAskOptions): (req: IncomingMessage, res: ServerResponse, next?: NextFunction) => Promise<void>;
export default docly;
