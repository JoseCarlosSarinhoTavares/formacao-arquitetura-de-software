import type IAccountRepository from "../../Infra/Repository/AccountRepository.ts";
import type IUseCase from "./IUseCase.ts";
import type OrderRepository from "../../Infra/Repository/OrderRepository.ts";
import Order from "../../Domain/Order.ts";
import type Mediator from "../../Infra/Handler/Mediator.ts";

export class PlaceOrder implements IUseCase {
    constructor(
        readonly accountRepository: IAccountRepository,
        readonly orderRepository: OrderRepository,
        readonly mediator: Mediator
    ) { }

    async Execute(input: Input): Promise<Output> {
        const account = await this.accountRepository.GetById(input.accountId);
        const order = Order.Create(input.accountId, input.marketId, input.side, input.quantity, input.price);
        await this.orderRepository.Save(order);
        await this.mediator.NotifyAll("orderPlaced", { orderId: order.orderId, marketId: order.marketId });
        return {
            orderId: order.orderId
        };
    }
}

type Input = {
    accountId: string;
    marketId: string;
    side: string;
    quantity: number;
    price: number;
}

type Output = {
    orderId: string;
}