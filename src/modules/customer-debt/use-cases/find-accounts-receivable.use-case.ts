import { HttpStatus, Injectable } from '@nestjs/common';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';
import { CustomerDebtEntity } from '../entities/customer-debt.entity';
import { CustomerDebtRepository } from '../repositories/customer-debt.repository';
import {
  AccountsReceivableQueryDto,
  CustomerDebtStatus,
} from '../dto/accounts-receivable-query.dto';

/** Um item da listagem: um cliente com todas as suas dívidas */
export interface AccountsReceivableItem {
  customer: CustomerDebtEntity['customer'];
  debts: CustomerDebtEntity[];
}

interface AccountsReceivableResult {
  items: AccountsReceivableItem[];
  total: number;
}

@Injectable()
export class FindAccountsReceivableUseCase {
  constructor(
    private readonly customerDebtRepository: CustomerDebtRepository,
  ) {}

  async executePaginated(
    queryDto: AccountsReceivableQueryDto,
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

    const { status, startDate, endDate, customerName } = queryDto;

    const startDateObj = startDate
      ? new Date(startDate + 'T00:00:00.000Z')
      : undefined;
    const endDateObj = endDate
      ? new Date(endDate + 'T23:59:59.999Z')
      : undefined;

    const allDebts = await this.customerDebtRepository.findAllByCustomerLicense(
      customerLicenseId,
      {
        search,
        status,
        customerName,
        startDate: startDateObj,
        endDate: endDateObj,
      },
    );

    // Agrupar por cliente (customerId): um único item da listagem por cliente
    const byCustomer = new Map<string, CustomerDebtEntity[]>();
    for (const debt of allDebts) {
      const key = String(debt.customerId);
      if (!byCustomer.has(key)) byCustomer.set(key, []);
      byCustomer.get(key)!.push(debt);
    }

    // Ordenar dívidas dentro de cada cliente (PENDING/PARTIAL primeiro, depois por vencimento)
    const statusPriority: Record<CustomerDebtStatus, number> = {
      PENDING: 0,
      PARTIAL: 0,
      PAID: 1,
    };
    const sortDebts = (debts: CustomerDebtEntity[]) =>
      debts.toSorted((a, b) => {
        const pa = statusPriority[a.status];
        const pb = statusPriority[b.status];
        if (pa !== pb) return pa - pb;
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

    // Montar itens: um por cliente, com suas dívidas já ordenadas
    const allItems: AccountsReceivableItem[] = [];
    for (const [, debts] of byCustomer) {
      const sortedDebts = sortDebts(debts);
      const first = sortedDebts[0];
      allItems.push({
        customer: first.customer!,
        debts: sortedDebts,
      });
    }

    // Ordenar itens (clientes): priorizar quem tem PENDING/PARTIAL, depois por próximo vencimento
    const sortedItems = allItems.toSorted((a, b) => {
      const aMinPriority = Math.min(
        ...a.debts.map((d) => statusPriority[d.status]),
      );
      const bMinPriority = Math.min(
        ...b.debts.map((d) => statusPriority[d.status]),
      );
      if (aMinPriority !== bMinPriority) return aMinPriority - bMinPriority;
      const aFirstDue =
        a.debts[0].installments && a.debts[0].installments.length > 0
          ? a.debts[0].installments[0].dueDate
          : a.debts[0].createdAt;
      const bFirstDue =
        b.debts[0].installments && b.debts[0].installments.length > 0
          ? b.debts[0].installments[0].dueDate
          : b.debts[0].createdAt;
      return aFirstDue.getTime() - bFirstDue.getTime();
    });

    const total = sortedItems.length;
    const start = (page - 1) * limit;
    const end = start + limit;
    const paginated = sortedItems.slice(start, end);

    return {
      items: paginated,
      total,
    };
  }
}
