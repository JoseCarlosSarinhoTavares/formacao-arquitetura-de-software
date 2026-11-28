import type Mediator from "./Mediator.ts";
import type { ExecuteOrder } from "../../Application/UseCase/ExecuteOrder.ts";


export default class OrderHandler {
    constructor(readonly mediator: Mediator, executeOrder: ExecuteOrder) {
        mediator.Register("orderPlaced", async (event: any) => {
            await executeOrder.Execute(event.marketId);
        });
     }
}