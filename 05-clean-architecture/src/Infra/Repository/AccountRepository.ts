import type { Balance } from "../../Domain/Account.ts";
import Account from "../../Domain/Account.ts";
import type IDatabaseConnection from "../Database/IDatabaseConnection.ts";

export default interface IAccountRepository {
    Save (account: Account): Promise<void>;
    Update (account: Account): Promise<void>;
    GetById (accountId: string): Promise<Account>;
    List (): Promise<Account[]>;
}

export class AccountRepository implements IAccountRepository {
    constructor (readonly databaseConnection: IDatabaseConnection) { }

    async Save(account: Account): Promise<void> {      
        await this.databaseConnection.Query("insert into app.account (account_id, name, email, document, password) values ($1, $2, $3, $4, $5)", 
            [account.accountId, account.GetName(), account.email, account.document, account.password]);
        for (const balance of account.balances) {
            await this.databaseConnection.Query("insert into app.balance (account_id, asset_id, quantity) values ($1, $2, $3) on conflict (account_id, asset_id) do update set quantity = excluded.quantity", 
            [account.accountId, balance.assetId, balance.quantity]);
        }   
    }

    async Update(account: Account): Promise<void> {
        await this.databaseConnection.Query("update app.account set name = $1, email = $2, document = $3, password = $4 where account_id = $5", 
            [account.GetName(), account.email, account.document, account.password, account.accountId]);
        for (const balance of account.balances) {
            await this.databaseConnection.Query("insert into app.balance (account_id, asset_id, quantity) values ($1, $2, $3) on conflict (account_id, asset_id) do update set quantity = excluded.quantity", 
            [account.accountId, balance.assetId, balance.quantity]);
        }
    }

    async GetById(accountId: string): Promise<Account> {
        const [accountData] = await this.databaseConnection.Query("select * from app.account where account_id = $1", [accountId]);
        if (!accountData) throw new Error("Account not found");
        const balancesData = await this.databaseConnection.Query("select * from app.balance where account_id = $1", [accountId]);
        const balances: Balance[] = [];
        for (const balanceData of balancesData) {
            balances.push({
                assetId: balanceData.asset_id,
                quantity: parseFloat(balanceData.quantity)
            })
        }
        const account = new Account(accountData.account_id, accountData.name, accountData.email,
        accountData.document, accountData.password, balances
        );
        return account;
    };

    async List (): Promise<Account[]> {
        const accountsData = await this.databaseConnection.Query("select * from app.account", []);
        const accounts: Account[] = [];
        for (const accountData of accountsData) {
            const account = new Account(accountData.account_id, accountData.name, accountData.email,
            accountData.document, accountData.password, []);
            accounts.push(account);
        }
        return accounts;
    }
}

export class AccountRepositoryFake implements IAccountRepository {
    accounts: Account[] = [];
    async Save(account: Account): Promise<void>{
        this.accounts.push(account);
    }

    async Update(account: unknown): Promise<void> {
        
    }

    async GetById(accountId: string): Promise<Account>{
        const account = this.accounts.find(account => account.accountId === accountId);
        if(!account) throw new Error("Account not found");
        return account;
    }

    async List(): Promise<Account[]> {
        return this.accounts;
    }
}