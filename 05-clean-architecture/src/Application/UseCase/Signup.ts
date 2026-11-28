import type IAccountRepository from "../../Infra/Repository/AccountRepository.ts";
import Account from "../../Domain/Account.ts";
import type IUseCase from "./IUseCase.ts";

export class Signup implements IUseCase {
    constructor(
        readonly accountRepository: IAccountRepository
    ) { }

    async Execute(input: Input): Promise<Output> {
        const account = Account.Create(input.name, input.email, input.document, input.password);
        await this.accountRepository.Save(account);
        return {
            accountId: account.accountId
        };
    }
}

type Input = {
    name: string;
    email: string;
    document: string;
    password: string;
}

type Output = {
    accountId: string;
}