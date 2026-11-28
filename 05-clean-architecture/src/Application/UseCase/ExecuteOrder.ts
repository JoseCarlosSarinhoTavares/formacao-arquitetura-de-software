import type IUseCase from "./IUseCase.ts";
import Order from "../../Domain/Order.ts";
import type OrderRepository from "../../Infra/Repository/OrderRepository.ts";

export class ExecuteOrder implements IUseCase {
    constructor(
        readonly orderRepository: OrderRepository
    ) { }

    async Execute(marketId: string): Promise<void> {
        while (true) {
            const orders = await this.orderRepository.ListByMarketIdAndStatus(marketId, "open");
            const [highestBuy] = orders.filter((order: Order) => order.side === "buy").sort((a, b) => b.price - a.price);
            const [lowestSell] = orders.filter((order: Order) => order.side === "sell").sort((a, b) => a.price - b.price);
            if (!highestBuy || !lowestSell || highestBuy.price < lowestSell.price) break;
            const quantity = Math.min(highestBuy.quantity, lowestSell.quantity);
            const price = (highestBuy.timestamp.getTime() > lowestSell.timestamp.getTime()) ? highestBuy.price : lowestSell.price;
            highestBuy.Fill(quantity, price);
            lowestSell.Fill(quantity, price);
            await this.orderRepository.Update(highestBuy);
            await this.orderRepository.Update(lowestSell);
        }
    }
}