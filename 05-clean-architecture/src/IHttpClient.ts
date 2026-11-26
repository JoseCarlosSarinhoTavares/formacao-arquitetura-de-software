import axios from "axios";

export default interface IHttpClient {
    Get(url: string): Promise<any>;
    Post(url: string, body: any, headers?: any): Promise<any>;
}

export class AxiosAdapter implements IHttpClient {
    async Get(url: string): Promise<any> {
        const response = await axios.get(url);
        return response.data;
    }

    async Post(url: string, body: any, headers?: any): Promise<any> {
        const response = await axios({ 
            url,
            method: "POST",
            headers,
            data: body
        });
        return response.data;
    }
}