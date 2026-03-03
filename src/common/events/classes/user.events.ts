export class UserCreatedEvent {
  constructor(
    public readonly userId: string,
    public readonly email: string,
    public readonly name: string,
  ) {}
}

export class UserLoggedInEvent {
  constructor(public readonly userId: string) {}
}
