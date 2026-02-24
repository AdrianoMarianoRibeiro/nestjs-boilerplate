import { applyDecorators, HttpStatus } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ActivateLicenseDto } from '../../../../modules/license/dto/activate-license.dto';

export function ApiActivateLicense() {
  return applyDecorators(
    ApiTags('License'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Ativar uma licença',
      description: `
**Como usar esta API:**

Ativa uma nova licença para um determinado \`CustomerLicense\` (empresa/cliente).
Esta rota é tipicamente utilizada uma única vez por chave de licença, no momento
de provisionamento do ambiente do cliente.

**Método HTTP:** POST

**Endpoint:** \`/license/activate\`

**Autenticação e autorização:**
- Requer token JWT válido no header \`Authorization: Bearer &lt;token&gt;\`.
- Apenas usuários com role **ADMIN** podem acessar esta rota.

**Body (JSON):**

| Campo             | Tipo    | Obrigatório | Descrição                                                                | Exemplo                                   |
|-------------------|---------|------------|---------------------------------------------------------------------------|-------------------------------------------|
| key               | string  | Sim        | Chave de ativação da licença                                              | "ABCD-1234-EFGH-5678-IJKL"                |
| validityInDays    | number  | Sim        | Quantidade de dias de validade da licença (mínimo 1)                      | 365                                       |
| customerLicenseId | string  | Sim        | UUID do registro de CustomerLicense que receberá esta licença ativa       | "018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b"   |

**Fluxo resumido:**
1. Valida os dados de entrada.

2. Localiza o CustomerLicense pelo UUID informado.

3. Cria um novo registro de licença com data de expiração calculada.

4. Retorna os dados da licença com campos derivados de status (expirada, válida, etc.) e links HATEOAS.

**Observações importantes:**
- A ativação de licença deve ser realizada apenas por administradores do sistema.
- O vínculo é feito sempre com um \`CustomerLicense\` existente.
      `,
    }),
    ApiBody({
      type: ActivateLicenseDto,
      description: 'Dados necessários para ativar uma licença.',
      examples: {
        body: {
          value: {
            key: 'ABCD-1234-EFGH-5678-IJKL',
            validityInDays: 365,
            customerLicenseId: '018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b',
          },
        },
      },
    }),
    ApiResponse({
      status: HttpStatus.CREATED,
      description: 'Licença ativada com sucesso.',
      schema: {
        example: {
          statusCode: HttpStatus.CREATED,
          message: 'Operação realizada com sucesso!',
          data: {
            uuid: '019c7a21-1f2a-7f4b-a1bc-e2215c1d8c11',
            key: 'ABCD-1234-EFGH-5678-IJKL',
            validityInDays: 365,
            expiresAt: '2026-02-24T12:00:00.000Z',
            createdAt: '2025-02-24T12:00:00.000Z',
            updatedAt: '2025-02-24T12:00:00.000Z',
            deletedAt: null,
            customerLicense: {
              uuid: '018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b',
              name: 'Loja Exemplo LTDA',
              document: '12.345.678/0001-90',
            },
            isExpired: false,
            isValid: true,
            daysUntilExpiry: 365,
            isExpiringSoon: false,
            _links: [
              {
                rel: 'self',
                method: 'GET',
                href: '/license/019c7a21-1f2a-7f4b-a1bc-e2215c1d8c11',
              },
            ],
          },
        },
      },
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description:
        'CustomerLicense (cliente) não encontrado para o UUID informado.',
      schema: {
        example: {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Atenção!',
          data: 'Licença não encontrada',
        },
      },
    }),
    ApiResponse({
      status: HttpStatus.UNPROCESSABLE_ENTITY,
      description: 'Dados inválidos para ativação da licença.',
      schema: {
        example: {
          statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
          message: 'Atenção!',
          data: {
            key: 'A chave é obrigatória',
            validityInDays: 'A validade mínima é de 1 dia',
            customerLicenseId: 'O UUID do customerLicense é obrigatório',
          },
        },
      },
    }),
  );
}

export function ApiGetLicenseStatus() {
  return applyDecorators(
    ApiTags('License'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Consultar status da licença atual do usuário',
      description: `
**Como usar esta API:**

Retorna o status da licença associada ao \`CustomerLicense\` do usuário autenticado.
É útil para telas de administração e guardas de rota no frontend.

**Método HTTP:** GET

**Endpoint:** \`/license/status\`

**Autenticação:**
- Requer token JWT válido no header \`Authorization: Bearer &lt;token&gt;\`.

- Apenas usuários com role **ADMIN** podem acessar esta rota.

- O usuário deve estar associado a um \`CustomerLicense\`.

**Retorno principal:**
- Dados da licença atual (mais recente e não deletada) da empresa do usuário.

- Campos derivados para facilitar o consumo no frontend:
  - \`isExpired\`: indica se a licença já expirou.

  - \`isValid\`: indica se a licença está válida (não expirada e não deletada).

  - \`daysUntilExpiry\`: dias restantes até a expiração.
  
  - \`isExpiringSoon\`: indica se a licença expira em até 30 dias.

**Quando não há licença ativa:**
- O endpoint retorna null no corpo, permitindo que o frontend trate fluxos de ativação.
      `,
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Licença encontrada (ou null quando não configurada).',
      schema: {
        example: {
          uuid: '019c7a21-1f2a-7f4b-a1bc-e2215c1d8c11',
          key: 'ABCD-1234-EFGH-5678-IJKL',
          validityInDays: 365,
          expiresAt: '2026-02-24T12:00:00.000Z',
          createdAt: '2025-02-24T12:00:00.000Z',
          updatedAt: '2025-02-24T12:00:00.000Z',
          deletedAt: null,
          customerLicense: {
            uuid: '018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b',
            name: 'Loja Exemplo LTDA',
            document: '12.345.678/0001-90',
          },
          isExpired: false,
          isValid: true,
          daysUntilExpiry: 365,
          isExpiringSoon: false,
          _links: [
            {
              rel: 'self',
              method: 'GET',
              href: '/license/019c7a21-1f2a-7f4b-a1bc-e2215c1d8c11',
            },
          ],
        },
      },
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description:
        'Usuário não está associado a nenhuma licença de cliente (CustomerLicense).',
      schema: {
        example: {
          statusCode: HttpStatus.FORBIDDEN,
          message: 'Atenção!',
          data: 'Usuário não está associado a nenhuma licença de cliente',
        },
      },
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Token JWT ausente ou inválido.',
      schema: {
        example: {
          statusCode: HttpStatus.UNAUTHORIZED,
          message: 'Atenção!',
          data: 'Usuário não autenticado. Por favor, faça login para acessar este recurso.',
        },
      },
    }),
  );
}
