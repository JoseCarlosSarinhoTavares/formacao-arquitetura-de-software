import type { ExecuteOrder } from "./ExecuteOrder.ts";
import type Mediator from "./Mediator.ts";

export default class OrderHandler {
    constructor(readonly mediator: Mediator, executeOrder: ExecuteOrder) {
        mediator.Register("orderPlaced", async (event: any) => {
            await executeOrder.Execute(event.marketId);
        });
     }
}