import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsUUID, ArrayMinSize, ValidateIf } from 'class-validator';

export class PayInstallmentBatchDto {
  @ApiPropertyOptional({
    description:
      'Lista de UUIDs das parcelas a serem pagas. Use este campo para pagar algumas parcelas específicas. Informe este OU debtUuid, não ambos.',
    example: [
      '018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b',
      '018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0c',
    ],
    type: [String],
    isArray: true,
  })
  @ValidateIf((object: PayInstallmentBatchDto) => !object.debtUuid)
  @IsArray()
  @ArrayMinSize(1, {
    message: 'installmentUuids deve ter pelo menos um UUID quando informado',
  })
  @IsUUID('all', {
    each: true,
    message: 'Cada elemento de installmentUuids deve ser um UUID válido',
  })
  installmentUuids?: string[];

  @ApiPropertyOptional({
    description:
      'UUID do fiado. Use este campo para quitar todas as parcelas pendentes deste fiado. Informe este OU installmentUuids, não ambos.',
    example: '018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b',
  })
  @ValidateIf(
    (object: PayInstallmentBatchDto) => !object.installmentUuids?.length,
  )
  @IsUUID('all', { message: 'debtUuid deve ser um UUID válido' })
  debtUuid?: string;
}
