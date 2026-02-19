import { DashboardTransactionEntity } from '../entities/dashboard-transaction.entity';
import { HateoasUtil } from '../../../common/utils/hateoas.util';

export abstract class DashboardTransactionMapper {
  static toResponse(transaction: DashboardTransactionEntity) {
    return HateoasUtil.format(
      {
        uuid:          transaction.uuid,
        type:          transaction.type,
        referenceUuid: transaction.referenceUuid,
        amount:        transaction.amount,
        description:   transaction.description,
        metadata:      transaction.metadata,
        occurredAt:    transaction.occurredAt,
        createdAt:     transaction.createdAt,
        updatedAt:     transaction.updatedAt,
      },
      [
        {
          rel:         'all',
          method:      'GET',
          href:        '/dashboard/transactions',
          description: 'Listar todas as transações',
        },
      ],
    );
  }

  static toLinksDefault() {
    return HateoasUtil.format(
      {},
      [
        {
          rel:         'transactions',
          href:        '/dashboard/transactions',
          method:      'GET',
          description: 'Listar transações do dashboard',
        },
        {
          rel:         'summary',
          href:        '/dashboard/summary',
          method:      'GET',
          description: 'Resumo do dashboard por período',
        },
      ],
    );
  }
}
