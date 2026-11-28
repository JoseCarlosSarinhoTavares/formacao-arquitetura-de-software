
import type PaymentGateway from "../../Infra/Gateway/PaymentGateway.ts";
import type IAccountRepository from "../../Infra/Repository/AccountRepository.ts";
import type IUseCase from "./IUseCase.ts";

export class Deposit implements IUseCase {
    constructor(
        readonly accountRepository: IAccountRepository,
        readonly paymentGateway: PaymentGateway
    ) { }

    async Execute(input: Input): Promise<void> {
        const account = await this.accountRepository.GetById(input.accountId);
        const inputProcessTransaction = {
            creditCardHolder: input.creditCardHolder,
            creditCardNumber: input.creditCardNumber,
            creditCardExpDate: input.creditCardExpiration,
            creditCardCvv: input.creditCardCvv,
            amount: input.quantity
        };
        const outputProcessTransaction = await this.paymentGateway.ProcessTransaction(inputProcessTransaction);
        if (outputProcessTransaction.autorizada === "1") {
            account.Deposit(input.assetId, input.quantity);
            await this.accountRepository.Update(account);
        }
    }
}

type Input = {
    accountId: string;
    assetId: string;
    quantity: number;
    creditCardHolder: string;
    creditCardNumber: string;
    creditCardExpiration: string;
    creditCardCvv: string;
}