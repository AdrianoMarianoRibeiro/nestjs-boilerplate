import { HttpStatus, Injectable } from '@nestjs/common';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { ArithmeticOperationUtil } from '../../../common/utils/arithmetic-operation.util';
import { CustomerRepository } from '../../customers/repositories/customer.repository';
import { UserEntity } from '../../users/entities/user.entity';
import { CreateCustomerDebtWithoutSaleDto } from '../dto/create-customer-debt-without-sale.dto';
import { CustomerDebtEntity } from '../entities/customer-debt.entity';
import { CustomerDebtRepository } from '../repositories/customer-debt.repository';

@Injectable()
export class CreateCustomerDebtWithoutSaleUseCase {
  constructor(
    private readonly customerDebtRepository: CustomerDebtRepository,
    private readonly customerRepository: CustomerRepository,
  ) {}

  async execute(
    dto: CreateCustomerDebtWithoutSaleDto,
    currentUser: UserEntity,
  ): Promise<CustomerDebtEntity> {
    const customerLicenseId = currentUser.customerLicenseId;
    if (!customerLicenseId) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    const customer = await this.customerRepository.findByUuid(
      dto.customerUuid,
      customerLicenseId,
    );
    if (!customer) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: 'Cliente não encontrado',
      });
    }

    const installments = this.buildInstallmentsByChargeDay(
      dto.totalAmount,
      dto.installmentsCount,
      dto.chargeDay,
    );

    return this.customerDebtRepository.create({
      customerId: customer.id,
      customerLicenseId,
      totalAmount: dto.totalAmount,
      installmentsCount: dto.installmentsCount,
      description: dto.description ?? null,
      installments,
    });
  }

  /**
   * Gera parcelas com vencimento no dia `chargeDay` de cada mês consecutivo.
   * Primeira parcela: próximo dia de cobrança (este mês se ainda não passou, senão próximo mês).
   */
  private buildInstallmentsByChargeDay(
    totalAmount: number,
    installmentsCount: number,
    chargeDay: number,
  ): { installmentNumber: number; amount: number; dueDate: Date }[] {
    const installmentAmount = ArithmeticOperationUtil.division(
      totalAmount,
      installmentsCount,
    );
    const installments: {
      installmentNumber: number;
      amount: number;
      dueDate: Date;
    }[] = [];

    const now = new Date();
    // Primeiro vencimento: dia chargeDay do mês atual ou do próximo
    let startMonth = now.getMonth();
    let startYear = now.getFullYear();
    const today = now.getDate();
    const lastDayOfCurrentMonth = new Date(
      startYear,
      startMonth + 1,
      0,
    ).getDate();
    const effectiveDay = Math.min(chargeDay, lastDayOfCurrentMonth);
    if (today > effectiveDay) {
      startMonth += 1;
      if (startMonth > 11) {
        startMonth = 0;
        startYear += 1;
      }
    }

    for (let index = 0; index < installmentsCount; index++) {
      const month = startMonth + index;
      const year = startYear + Math.floor(month / 12);
      const normalizedMonth = month % 12;
      const lastDay = new Date(year, normalizedMonth + 1, 0).getDate();
      const day = Math.min(chargeDay, lastDay);
      const dueDate = new Date(year, normalizedMonth, day);

      installments.push({
        installmentNumber: index + 1,
        amount:
          index === installmentsCount - 1
            ? ArithmeticOperationUtil.subtraction(
                totalAmount,
                ArithmeticOperationUtil.multiplication(
                  installmentAmount,
                  installmentsCount - 1,
                ),
              )
            : installmentAmount,
        dueDate,
      });
    }

    return installments;
  }
}
