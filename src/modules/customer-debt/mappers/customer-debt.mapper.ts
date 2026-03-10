import { CustomerEntity } from '../../customers/entities/customer.entity';
import { CustomerDebtEntity } from '../entities/customer-debt.entity';
import { HateoasUtil } from '../../../common/utils/hateoas.util';

export interface PaymentHistoryItem {
  date: string;
  amount: number;
}

export abstract class CustomerDebtMapper {
  /** Cliente para uso em listagens (ex.: contas a receber agrupado por cliente) */
  static toCustomerResponse(customer: CustomerEntity | undefined | null) {
    if (!customer) return undefined;
    const { id, customerLicenseId, ...rest } = customer as any;
    void id;
    void customerLicenseId;
    return rest;
  }

  static toResponse(
    debt: CustomerDebtEntity,
    paymentHistory?: PaymentHistoryItem[],
  ) {
    return CustomerDebtMapper.toResponseInternal(debt, true, paymentHistory);
  }

  /**
   * Mesmo que toResponse, mas sem incluir customer (evita duplicação em listagens como contas a receber).
   */
  static toResponseWithoutCustomer(
    debt: CustomerDebtEntity,
    paymentHistory?: PaymentHistoryItem[],
  ) {
    return CustomerDebtMapper.toResponseInternal(debt, false, paymentHistory);
  }

  private static toResponseInternal(
    debt: CustomerDebtEntity,
    includeCustomer: boolean,
    paymentHistory?: PaymentHistoryItem[],
  ) {
    const { id, saleId, customerId, customerLicenseId, ...debtResponse } = debt;
    void id;
    void saleId;
    void customerId;
    void customerLicenseId;

    if (debtResponse.installments) {
      debtResponse.installments = debtResponse.installments.map(
        (installment) => {
          const { id, customerDebtId, ...installmentResponse } =
            installment as any;
          void id;
          void customerDebtId;
          return installmentResponse;
        },
      );
    }

    if (includeCustomer && debtResponse.customer) {
      const { id, customerLicenseId, ...customerResponse } =
        debtResponse.customer as any;
      void id;
      void customerLicenseId;
      debtResponse.customer = customerResponse;
    } else if (!includeCustomer && debtResponse.customer !== undefined) {
      delete debtResponse.customer;
    }

    const links = [
      { rel: 'self', method: 'GET', href: `/customer-debts/${debt.uuid}` },
      { rel: 'all', method: 'GET', href: '/customer-debts' },
    ];

    if (debt.status !== 'PAID') {
      links.push({
        rel: 'register-payment',
        method: 'PATCH',
        href: `/customer-debts/${debt.uuid}/payments`,
      });
      if (debt.installments) {
        links.push({
          rel: 'pay-installment',
          method: 'POST',
          href: '/customer-debts/installments/pay',
        });
      }
    }

    if (paymentHistory !== undefined) {
      (debtResponse as Record<string, unknown>).paymentHistory = paymentHistory;
    }

    return HateoasUtil.format(debtResponse, links);
  }

  static toLinksDefault() {
    return HateoasUtil.format({}, [
      {
        rel: 'list',
        href: '/customer-debts',
        method: 'GET',
        description: 'Listar todos os fiados',
      },
    ]);
  }

  /** Parcela para relatório de vencimentos (sem _links por item). */
  static toInstallmentReportItem(
    installment: {
      uuid: string;
      amount: number;
      dueDate: Date;
      status: string;
      installmentNumber: number;
    },
    debt: CustomerDebtEntity,
  ) {
    return {
      uuid: installment.uuid,
      installmentNumber: installment.installmentNumber,
      amount: installment.amount,
      dueDate: installment.dueDate,
      status: installment.status,
      debtUuid: debt.uuid,
      customer: debt.customer
        ? CustomerDebtMapper.toCustomerResponse(debt.customer)
        : undefined,
    };
  }
}
