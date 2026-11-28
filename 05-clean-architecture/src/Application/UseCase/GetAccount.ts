
import type IAccountRepository from "../../Infra/Repository/AccountRepository.ts";
import type IUseCase from "./IUseCase.ts";

export class GetAccount implements IUseCase {
    constructor(
        readonly accountRepository: IAccountRepository,
    ) { }


    async Execute(accountId: string): Promise<Output> {
        const account = await this.accountRepository.GetById(accountId);
        const output = {
            accountId: account.accountId,
            name: account.GetName(),
            email: account.email,
            document: account.document,
            password: account.password,
            balances: account.balances.map(balance => ({
                assetId: balance.assetId,
                quantity: balance.quantity
            }))
        }
        return output;
    }
}

type Output = {
    accountId: string;
    name: string;
    email: string;
    document: string;
    password: string;
    balances: {
        assetId: string;
        quantity: number;
    }[];
}