import { HttpStatus, Injectable } from '@nestjs/common';
import { ProductRepository } from '../repositories/product.repository';
import { ProductEntity } from '../entities/product.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';
import { QueryDto } from '../../../common/dtos';

@Injectable()
export class FindProductsForSaleUseCase {
  constructor(private readonly productRepository: ProductRepository) {}

  async executePaginated(
    queryDto: QueryDto,
    currentUser: UserEntity,
  ): Promise<{ products: ProductEntity[]; total: number }> {
    const customerLicenseUuid = currentUser.customerLicenseUuid;

    if (!customerLicenseUuid) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    const page = queryDto.page || 1;
    const limit = queryDto.limit || 10;
    const skip = (page - 1) * limit;

    // Pega o termo de pesquisa e garante que não seja indefinido
    const search = queryDto.search?.trim();

    // Executa as consultas com os filtros de status = 'ACTIVE' e stockQuantity > 0 (lógica está no repository)
    // Se a pesquisa não for indefinida, mas for menor ou igual a 2, a pesquisa é ignorada pelo repositório (também está lá a lógica dos 3 caracteres)
    const [products, total] = await Promise.all([
      this.productRepository.findForSalePaginated(
        skip,
        limit,
        customerLicenseUuid,
        search,
      ),
      this.productRepository.countForSale(customerLicenseUuid, search),
    ]);

    return { products, total };
  }
}
