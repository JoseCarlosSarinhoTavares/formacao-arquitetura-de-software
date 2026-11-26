import express, { type Request, type Response } from "express";
import cors from "cors";

export default interface IHttpServer {
    Route(method: string, url: string, callback: Function): void;
    Listen(port: number): void;
}

export class ExpressAdapter implements IHttpServer {
    app: any;

    constructor() {
        this.app = express();
        this.app.use(express.json());
        this.app.use(cors());
    }
    
    Route(method: string, url: string, callback: Function): void {
        this.app[method](url, async (req: Request, res: Response) => {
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