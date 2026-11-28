import type IHttpServer from "./IHttpServer.ts";
import type { PlaceOrder } from "./PlaceOrder.ts";
import type { GetOrder } from "./GetOrder.ts";

export default class OrderController {
    constructor(readonly httpServer: IHttpServer, readonly placeOrder: PlaceOrder, readonly getOrder: GetOrder) {
        httpServer.Route("post", "/place_order", async (params: any, body: any) => {
            const input = body;
            const output = await placeOrder.Execute(input);
            return{
                orderId: output.orderId
            };
        })

        httpServer.Route("get", "/orders/:{orderId}", async (params: any, body: any) => {
            const orderId = params.orderId as string;
            const output = await getOrder.Execute(orderId);
            return output;
        })
    }
}