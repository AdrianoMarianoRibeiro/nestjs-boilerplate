import { Injectable } from "@nestjs/common";
import { Encrypter } from "@/common/cryptography/encrypter";
import { HashComparer } from "@/common/cryptography/hash-comparer";
import { WrongCredentialsError } from "./errors/wrong-credentials.error";
import { EnvService } from "@/common/env/env.service";
import { UsersRepository } from "@/database/repositories/users.repository";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { UserLoggedInEvent } from "@/common/events/classes/user.events";

interface AuthenticateUseCaseRequest {
  email: string;
  password: string;
}

interface AuthenticateUseCaseResponse {
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class AuthenticateUseCase {
  constructor(
    private readonly env: EnvService,
    private readonly usersRepository: UsersRepository,
    private readonly encrypter: Encrypter,
    private readonly hashComparer: HashComparer,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async execute({
    email,
    password,
  }: AuthenticateUseCaseRequest): Promise<AuthenticateUseCaseResponse> {
    const user = await this.usersRepository.findByEmail(email);

    if (!user) throw new WrongCredentialsError();

    const isPasswordValid = await this.hashComparer.compare(
      password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new WrongCredentialsError();
    }

    const payload = {
      sub: user.id,
      role: user.role.slug,
    };

    const accessToken = await this.encrypter.encrypt(
      { ...payload, type: "access" },
      {
        expiresIn: parseInt(this.env.get("JWT_ACCESS_TOKEN_EXPIRES_IN")),
      },
    );

    const refreshToken = await this.encrypter.encrypt(
      { ...payload, type: "refresh" },
      {
        expiresIn: parseInt(this.env.get("JWT_REFRESH_TOKEN_EXPIRES_IN")),
      },
    );

    this.eventEmitter.emit("user.logged-in", new UserLoggedInEvent(user.id));

    return {
      accessToken,
      refreshToken,
    };
  }
}
