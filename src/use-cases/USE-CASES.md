# Use Cases

Documentação da camada de casos de uso em `src/use-cases`: estrutura, erros e padrões.

---

## Índice

1. [Visão geral](#visão-geral)
2. [Estrutura](#estrutura)
3. [Erros](#erros)
4. [Como aplicar](#como-aplicar)
5. [Padrões](#padrões)

---

## Visão geral

A pasta `use-cases` concentra a **lógica de aplicação**: cada use-case é um fluxo executável (ex.: autenticar, logout, refresh token, pedir/resetar senha). Eles dependem de repositórios, stores, serviços common (criptografia, env, mail producers) e emitem erros que a camada HTTP converte em status HTTP. Não dependem de Nest nem de Fastify diretamente; apenas de interfaces e serviços injetáveis.

**Regra:** Um arquivo por use-case; interface de request/response explícita; erros customizados que estendem `HttpException`; testes unitários em `*.use-case.spec.ts`.

---

## Estrutura

### Por domínio e versão

- **v1/auth/** — autenticação e recuperação de senha:
  - `authenticate.use-case.ts` — login (email/senha → access + refresh token)
  - `logout.use-case.ts` — invalida refresh token (blacklist)
  - `refresh-token.use-case.ts` — novo access token a partir do refresh
  - `request-password-reset.use-case.ts` — gera token e envia e-mail (producer)
  - `reset-password.use-case.ts` — altera senha usando token de reset

### Erros (`errors/`)

- Erros que mapeiam para respostas HTTP:
  - `wrong-credentials.error.ts` → 401 Unauthorized
  - `invalid-refresh-token.error.ts` → 401
  - `user-not-found.error.ts` → 400 Bad Request
  - `user-already-exists.error.ts` → 409 Conflict
  - `invalid-or-expired-reset-token.error.ts` → 400

Cada erro estende a exceção Nest correspondente (`UnauthorizedException`, `BadRequestException`, `ConflictException`) para o filter HTTP tratar corretamente.

---

## Erros

| Classe                            | HTTP | Uso típico                       |
| --------------------------------- | ---- | -------------------------------- |
| `WrongCredentialsError`           | 401  | Login com credenciais inválidas  |
| `InvalidRefreshTokenError`        | 401  | Refresh token inválido/expirado  |
| `UserNotFoundError`               | 400  | Usuário não encontrado           |
| `UserAlreadyExistsError`          | 409  | E-mail já cadastrado             |
| `InvalidOrExpiredResetTokenError` | 400  | Token de reset inválido/expirado |

**Padrão:** Construtor sem argumentos ou com mensagem fixa; não expor detalhes internos em produção.

---

## Como aplicar

### Novo use-case

1. Criar arquivo `v1/<domínio>/<nome>.use-case.ts`.
2. Definir interfaces de request e response (ou tipo único se for trivial).
3. Classe `@Injectable()` com método `execute(...)` que recebe o request e retorna Promise da response.
4. Injetar repositórios, stores e serviços common necessários; não injetar controllers nem HTTP.
5. Registrar o use-case como provider no módulo que o consome (ex.: `HttpModule`).
6. Lançar erros de `use-cases/errors` quando a regra de negócio falhar.

Exemplo de esqueleto:

```ts
interface MeuUseCaseRequest { ... }
interface MeuUseCaseResponse { ... }

@Injectable()
export class MeuUseCase {
  constructor(
    private readonly algumRepo: AlgumRepository,
    private readonly env: EnvService,
  ) {}

  async execute(input: MeuUseCaseRequest): Promise<MeuUseCaseResponse> {
    // validações e regras de negócio
    // se falhar: throw new AlgumError()
    return { ... };
  }
}
```

### Novo erro

1. Criar em `errors/<nome>.error.ts`.
2. Estender a exceção HTTP adequada (`BadRequestException`, `UnauthorizedException`, `ConflictException`, etc.).
3. Mensagem genérica e estável para o cliente.

---

## Padrões

- **Um use-case, um fluxo:** Cada use-case representa um caso de uso completo; não dividir em “mini use-cases” só para reutilizar um passo — composição pode ser feita por serviços ou por chamada entre use-cases quando fizer sentido.
- **Request/Response tipados:** Manter interfaces ou tipos explícitos para entrada e saída; evita acoplamento com formato HTTP.
- **Dependências por interface:** Depender de `UsersRepository`, `PasswordResetTokenStore`, `Encrypter`, etc.; implementações vêm do módulo (Prisma, Redis, JWT).
- **Exceções como contrato:** Use-cases lançam exceções conhecidas; a camada HTTP não precisa de try/catch para mapear status — o filter trata.
- **Testes:** Um `*.use-case.spec.ts` por use-case; mocks ou fakes para repositórios e serviços (ex.: `FakeHasher`, `InMemoryUsersRepository`); cobrir caminhos felizes e erros esperados.

---

## Estrutura de pastas (referência)

```
src/use-cases/
├── errors/                    # Exceções HTTP (400, 401, 409, ...)
├── v1/
│   └── auth/                  # Use-cases de autenticação e senha
│       ├── *.use-case.ts
│       └── *.use-case.spec.ts
└── USE-CASES.md               # Este arquivo
```
