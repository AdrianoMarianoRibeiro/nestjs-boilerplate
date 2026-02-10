import { Module } from '@nestjs/common';
import { FilesController } from './files.controller';
import { GetFileUseCase } from './use-cases/get-file.use-case';
import { ListFilesUseCase } from './use-cases/list-files.use-case';
import { FileRepository } from './repositories/file.repository';
import { MinioStorageService } from '../../common/services/minio-storage.service';
import { FileUrlService } from '../../common/services/file-url.service';

/**
 * Módulo de gerenciamento de arquivos
 * Segue Clean Architecture e Dependency Injection do NestJS
 *
 * Responsabilidades:
 * - Configurar dependências do módulo
 * - Registrar providers (Use Cases, Repository, Services)
 * - Exportar serviços que podem ser usados por outros módulos
 *
 * Arquitetura:
 * Controller -> Use Cases -> Repository -> MinioStorageService
 *                         -> FileUrlService
 */
@Module({
  controllers: [FilesController],
  providers: [
    // Use Cases (Camada de Aplicação)
    GetFileUseCase,
    ListFilesUseCase,

    // Repository (Camada de Infraestrutura)
    FileRepository,

    // Services (Camada de Infraestrutura)
    MinioStorageService,
    FileUrlService,
  ],
  exports: [
    // Exportar services para uso em outros módulos
    FileRepository,
    FileUrlService,
    MinioStorageService,
  ],
})
export class FilesModule {}
