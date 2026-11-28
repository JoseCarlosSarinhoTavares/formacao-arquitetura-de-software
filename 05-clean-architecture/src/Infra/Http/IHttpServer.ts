import express, { type Request, type Response, type Express } from "express";
import cors from "cors";
import Hapi, { type Request as HapiRequest, type ResponseToolkit } from "@hapi/hapi";

export default interface IHttpServer {
    Route(method: string, url: string, callback: Function): void;
    Listen(port: number): void;
}

export class ExpressAdapter implements IHttpServer {
    app: Express;

    constructor() {
        this.app = express();
        this.app.use(express.json());
        this.app.use(cors());
    }
    
    Route(method: "get" | "post", url: string, callback: Function): void {
        this.app[method](url.replace(/\{|\}/g, ""), async (req: Request, res: Response) => {
            try {
                const output = await callback(req.params, req.body);
                res.json(output);
            } catch (e: any) {
                res.status(422).json({ error: e.message });
            }
        });
    }

    Listen(port: number): void {
        this.app.listen(port);
    }
}

export class HapiAdapter implements IHttpServer {
    server: Hapi.Server;

    constructor() {
        this.server = new Hapi.Server({});
    }

    Route(method: "get" | "post", url: string, callback: Function): void {
        this.server.route({
            method,
            path: url.replace(/\:/g, ""),
            handler: async (request: HapiRequest, reply: ResponseToolkit) => {
                try {
                    const output = await callback(request.params, request.payload);
                    return output;
                } catch (e: any) {
                    return reply.response({ error: e.message }).code(422);
                }
            }
        });
    }

    Listen(port: number): void {
        this.server.settings.port = port;
        this.server.start();
    }
}