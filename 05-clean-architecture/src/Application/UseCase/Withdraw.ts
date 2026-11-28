import type IAccountRepository from "../../Infra/Repository/AccountRepository.ts";
import type IUseCase from "./IUseCase.ts";

export class Withdraw implements IUseCase {
    constructor(
        readonly accountRepository: IAccountRepository
    ) { }

    async Execute(input: Input): Promise<void> {
        const account = await this.accountRepository.GetById(input.accountId);
        account.Withdraw(input.assetId, input.quantity);
        await this.accountRepository.Update(account);
    }
}

type Input = {
    accountId: string;
    assetId: string;
    quantity: number
}