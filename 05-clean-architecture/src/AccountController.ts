import type IHttpServer from "./IHttpServer.ts";
import type { Signup } from "./Signup.ts";
import type { GetAccount } from "./GetAccount.ts";

export default class AccountController {
    constructor(readonly httpServer: IHttpServer, readonly signup: Signup, readonly getAccount: GetAccount) {
        httpServer.Route("post", "/signup", async (params: any, body: any) => {
            const input = body;
            const output = await signup.Execute(input);
            return{
                accountId: output.accountId
            };
        })

        httpServer.Route("get", "/accounts/:{accountId}", async (params: any, body: any) => {
            const accountId = params.accountId as string;
            const output = await getAccount.Execute(accountId);
            return output;
        })
    }
}