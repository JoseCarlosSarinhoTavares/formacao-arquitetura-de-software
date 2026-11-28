import { afterEach, beforeEach, expect, test } from "vitest";
import Account from "../../src/Domain/Account.ts";
import { PgPromisseAdapter } from "../../src/Infra/Database/IDatabaseConnection.ts";
import type IDatabaseConnection from "../../src/Infra/Database/IDatabaseConnection.ts";
import { AccountRepository } from "../../src/Infra/Repository/AccountRepository.ts";

let databaseConnection: IDatabaseConnection;
let accountRepository: AccountRepository;

beforeEach(async () => {
    databaseConnection = new PgPromisseAdapter();
    accountRepository = new AccountRepository(databaseConnection);
});

test("Deve persistir uma conta", async (t) => {
    const account = Account.Create("John Doe", "john.doe@example.com", "97456321558", "Password123");
    await accountRepository.Save(account);
    const saveAccount = await accountRepository.GetById(account.accountId);
    expect(saveAccount.accountId).toBe(account.accountId);
    expect(saveAccount.GetName()).toBe(account.GetName());
    expect(saveAccount.email).toBe(account.email);
    expect(saveAccount.document).toBe(account.document);
    expect(saveAccount.password).toBe(account.password);
});

test("Deve persistir uma conta com recursos", async (t) => {
    const account = Account.Create("John Doe", "john.doe@example.com", "97456321558", "Password123");
    account.Deposit("USD", 100);
    await accountRepository.Save(account);
    const saveAccount = await accountRepository.GetById(account.accountId);
    expect(saveAccount.balances[0]?.assetId).toBe("USD");
    expect(saveAccount.balances[0]?.quantity).toBe(100);
});

test("Deve atualizar uma conta com recursos", async (t) => {
    const account = Account.Create("John Doe", "john.doe@example.com", "97456321558", "Password123");
    account.Deposit("USD", 100);
    await accountRepository.Save(account);
    const saveAccount = await accountRepository.GetById(account.accountId);
    saveAccount.SetName("john Cooper");
    saveAccount.Deposit("USD", 1000);
    await accountRepository.Update(saveAccount);
    const updatedAccount = await accountRepository.GetById(account.accountId);
    expect(updatedAccount.GetName()).toBe("john Cooper");
    expect(updatedAccount.balances[0]?.assetId).toBe("USD");
    expect(updatedAccount.balances[0]?.quantity).toBe(1100);
});

afterEach(async () => {
    await databaseConnection.Close();
});