import { afterEach, beforeEach, expect, test } from "vitest";
import type IDatabaseConnection from "../../src/Infra/Database/IDatabaseConnection.ts";
import { PgPromisseAdapter } from "../../src/Infra/Database/IDatabaseConnection.ts";
import { AccountRepository } from "../../src/Infra/Repository/AccountRepository.ts";
import { Signup } from "../../src/Application/UseCase/Signup.ts";
import { GetAccount } from "../../src/Application/UseCase/GetAccount.ts";

let databaseConnection: IDatabaseConnection;
let accountRepository: AccountRepository;

beforeEach(async () => {
    databaseConnection = new PgPromisseAdapter();
    accountRepository = new AccountRepository(databaseConnection);
});

test("Deve criar uma conta", async (t) => {
    const signup = new Signup(accountRepository);
    const getAccount = new GetAccount(accountRepository);
    const input = {
        name: "John Doe",
        email: "john.doe@example.com",
        document: "974.563.215-58",
        password: "Password123"
    };
    const outputSignup = await signup.Execute(input);
    const outputGetAccount = await getAccount.Execute(outputSignup.accountId);
    expect(outputGetAccount.accountId).toBe(outputSignup.accountId);
    expect(outputGetAccount.name).toBe(input.name);
    expect(outputGetAccount.email).toBe(input.email);
    expect(outputGetAccount.document).toBe(input.document);
    expect(outputGetAccount.password).toBe(input.password);
});

afterEach(async () => {
    await databaseConnection.Close();
});