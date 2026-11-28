export default interface IUseCase {
    Execute(input: Input): Promise<Output | void>;
}

type Input = { }
type Output = { }