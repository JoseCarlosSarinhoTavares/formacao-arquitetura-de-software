import Order from "../../Domain/Order.ts";
import type IDatabaseConnection from "../Database/IDatabaseConnection.ts";

export default interface IOrderRepository {
    Save (order: Order): Promise<void>;
    Update (order: Order): Promise<void>;
    GetById (orderId: string): Promise<Order>;
    ListByMarketIdAndStatus (marketId: string, status: string): Promise<Order[]>;
}

export class OrderRepository implements IOrderRepository {
    constructor (readonly databaseConnection: IDatabaseConnection) { }
    
    async Save(order: Order): Promise<void> {
        await this.databaseConnection.Query("insert into app.order (order_id, account_id, market_id, side, quantity, price, status, fill_quantity, fill_price, timestamp) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)", 
            [order.orderId, order.accountId, order.marketId, order.side, order.quantity, order.price, order.status, order.fillQuantity, order.fillPrice, order.timestamp]);            
    }

    async Update(order: Order): Promise<void> {
        await this.databaseConnection.Query("update app.order set status = $1, fill_quantity = $2, fill_price = $3 where order_id = $4", 
            [order.status, order.fillQuantity, order.fillPrice, order.orderId]);
    }

    async GetById(orderId: string): Promise<Order> {
        const [orderData] = await this.databaseConnection.Query("select * from app.order where order_id = $1", 
            [orderId]);
        const order = new Order(
            orderData.order_id,
            orderData.account_id,
            orderData.market_id,
            orderData.side,
            parseFloat(orderData.quantity),
            parseFloat(orderData.price),
            parseFloat(orderData.fill_quantity),
            parseFloat(orderData.fill_price),
            orderData.status,
            orderData.timestamp
        );
        return order;
    };

    async ListByMarketIdAndStatus(marketId: string, status: string): Promise<Order[]> {
        const ordersData = await this.databaseConnection.Query("select * from app.order where market_id = $1 and status = $2", 
            [marketId, status]);
        const orders: Order[] = [];
        for (const orderData of ordersData) {
            const order = new Order(
                orderData.order_id,
                orderData.account_id,
                orderData.market_id,
                orderData.side,
                parseFloat(orderData.quantity),
                parseFloat(orderData.price),
                parseFloat(orderData.fill_quantity),
                parseFloat(orderData.fill_price),
                orderData.status,
                orderData.timestamp
            );
            orders.push(order);
        }
        return orders;
    };
}