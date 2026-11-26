import pgp from 'pg-promise';

export default interface IDatabaseConnection {
    Query(statement: string, params: any[]): Promise<any>;
    Close(): Promise<void>;
}

export class PgPromisseAdapter implements IDatabaseConnection {
    connection: any;
    
    constructor() {
        this.connection = pgp()("postgres://postgres:123456@localhost:5433/app");
    }

    async Query(statement: string, params: any[]): Promise<any> {
        return this.connection.query(statement, params);
    }

    async Close(): Promise<void> {
        await this.connection.$pool.end();
    }
}