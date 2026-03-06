import { HttpStatus, Injectable } from '@nestjs/common';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { QueryDto } from '../../../common/dtos';
import { UserEntity } from '../../users/entities/user.entity';
import { CustomerDebtEntity } from '../entities/customer-debt.entity';
import { CustomerDebtRepository } from '../repositories/customer-debt.repository';
import { CustomerDebtStatus } from '../dto/accounts-receivable-query.dto';

interface AccountsReceivableResult {
  debts: CustomerDebtEntity[];
  total: number;
}

@Injectable()
export class FindAccountsReceivableUseCase {
  constructor(
    private readonly customerDebtRepository: CustomerDebtRepository,
  ) {}

  async executePaginated(
    queryDto: QueryDto & { status?: CustomerDebtStatus },
    currentUser: UserEntity,
  ): Promise<AccountsReceivableResult> {
    const customerLicenseId = currentUser.customerLicenseId;

    if (!customerLicenseId) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    const page = queryDto.page || 1;
    const limit = queryDto.limit || 10;
    const search = queryDto.search;

    const allDebts = await this.customerDebtRepository.findAllByCustomerLicense(
      customerLicenseId,
      search,
    );

    // Filtrar por status, se informado
    const filteredByStatus = queryDto.status
      ? allDebts.filter((debt) => debt.status === queryDto.status)
      : allDebts;

    // Priorizar PENDING e PARTIALLY_PAID em relação a PAID
    const statusPriority: Record<CustomerDebtStatus, number> = {
      PENDING: 0,
      PARTIALLY_PAID: 0,
      PAID: 1,
    };

    const sorted = filteredByStatus.sort((a, b) => {
      const pa = statusPriority[a.status];
      const pb = statusPriority[b.status];
      if (pa !== pb) return pa - pb;

      // Dentro do mesmo grupo, ordenar pelo próximo vencimento (ou createdAt)
      const aFirstDue =
        a.installments && a.installments.length > 0
          ? a.installments[0].dueDate
          : a.createdAt;
      const bFirstDue =
        b.installments && b.installments.length > 0
          ? b.installments[0].dueDate
          : b.createdAt;

      return aFirstDue.getTime() - bFirstDue.getTime();
    });

    const total = sorted.length;
    const start = (page - 1) * limit;
    const end = start + limit;
    const paginated = sorted.slice(start, end);

    return {
      debts: paginated,
      total,
    };
  }
}
