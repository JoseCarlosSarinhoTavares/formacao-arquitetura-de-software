import { afterEach, beforeEach, expect, test } from "vitest";
import { PaymentGatewayFake } from "../../src/Infra/Gateway/PaymentGateway.ts";
import { Signup } from "../../src/Application/UseCase/Signup.ts";
import { GetAccount } from "../../src/Application/UseCase/GetAccount.ts";
import { AccountRepository } from "../../src/Infra/Repository/AccountRepository.ts";
import { Deposit } from "../../src/Application/UseCase/Deposit.ts";
import { Withdraw } from "../../src/Application/UseCase/Withdraw.ts";
import type IDatabaseConnection from "../../src/Infra/Database/IDatabaseConnection.ts";
import { PgPromisseAdapter } from "../../src/Infra/Database/IDatabaseConnection.ts";

let databaseConnection: IDatabaseConnection;
let accountRepository: AccountRepository;

beforeEach(async () => {
    databaseConnection = new PgPromisseAdapter();
    accountRepository = new AccountRepository(databaseConnection);
});

test("Deve fazer um saque na conta", async (t) => {
    const paymentGateway = new PaymentGatewayFake();
    const signup = new Signup(accountRepository);
    const getAccount = new GetAccount(accountRepository);
    const deposit = new Deposit(accountRepository, paymentGateway);
    const withdraw = new Withdraw(accountRepository);
    const inputSignup = {
        name: "John Doe",
        email: "john.doe@example.com",
        document: "974.563.215-58",
        password: "Password123"
    };
    const outputSignup = await signup.Execute(inputSignup);
    const inputDeposit = {
        accountId: outputSignup.accountId,
        assetId: "USD",
        quantity: 100,
        creditCardHolder: "John Doe",
        creditCardNumber: "4111111111111111",
        creditCardExpiration: "12/2027",
        creditCardCvv: "123"
    };
    await deposit.Execute(inputDeposit);
    const inputWithdraw = {
        accountId: outputSignup.accountId,
        assetId: "USD",
        quantity: 50
    };
    await withdraw.Execute(inputWithdraw);
    const outputGetAccount = await getAccount.Execute(outputSignup.accountId);
    expect(outputGetAccount.balances[0]?.assetId).toBe("USD");
    expect(outputGetAccount.balances[0]?.quantity).toBe(50);
});

test("Não deve fazer um saque em uma conta que não existe", async (t) => {
    const withdraw = new Withdraw(accountRepository);
    const inputWithdraw = {
        accountId: crypto.randomUUID(),
        assetId: "USD",
        quantity: 50
    };
    await expect(withdraw.Execute(inputWithdraw)).rejects.toThrow("Account not found");
});

test("Não deve fazer um saque na conta com saldo insuficiente", async (t) => {
    const paymentGateway = new PaymentGatewayFake();
    const signup = new Signup(accountRepository);
    const getAccount = new GetAccount(accountRepository);
    const deposit = new Deposit(accountRepository, paymentGateway);
    const withdraw = new Withdraw(accountRepository);
    const inputSignup = {
        name: "John Doe",
        email: "john.doe@example.com",
        document: "974.563.215-58",
        password: "Password123"
    };
    const outputSignup = await signup.Execute(inputSignup);
    const inputDeposit = {
        accountId: outputSignup.accountId,
        assetId: "USD",
        quantity: 50,
        creditCardHolder: "John Doe",
        creditCardNumber: "4111111111111111",
        creditCardExpiration: "12/2027",
        creditCardCvv: "123"
    };
    await deposit.Execute(inputDeposit);
    const inputWithdraw = {
        accountId: outputSignup.accountId,
        assetId: "USD",
        quantity: 100
    };
    await expect(withdraw.Execute(inputWithdraw)).rejects.toThrow("Insufficient balance");
});

afterEach(async () => {
    await databaseConnection.Close();
});