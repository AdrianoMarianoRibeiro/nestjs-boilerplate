import { HttpStatus, Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client as MinioClient } from 'minio';
import { CustomException } from '../exceptions/custom.exception';
import type {
  IFileUploadOptions,
  IFileValidationOptions,
  IStorageService,
  IStoredFile,
  UploadedFile,
} from '../interfaces/storage.interface';
import { generateUuidV7 } from '../utils/uuid.util';

/**
 * Service para gerenciamento de arquivos usando MinIO
 * Implementa IStorageService (Dependency Inversion Principle)
 * Segue Single Responsibility Principle - apenas gerenciamento de storage
 */
@Injectable()
export class MinioStorageService implements OnModuleInit, IStorageService {
  private readonly minioClient: MinioClient;
  private readonly bucketName: string;
  private readonly endpoint: string;
  private readonly port: number;
  private readonly useSSL: boolean;

  constructor(private readonly configService: ConfigService) {
    // Configurar cliente MinIO
    this.endpoint = this.configService.get<string>(
      'MINIO_ENDPOINT',
      'localhost',
    );
    this.port = this.parseIntEnv('MINIO_PORT', 9000);
    const accessKey = this.configService.get<string>(
      'MINIO_ACCESS_KEY',
      'minioadmin',
    );
    const secretKey = this.configService.get<string>(
      'MINIO_SECRET_KEY',
      'minioadmin',
    );

    // Converter string para boolean corretamente
    this.useSSL = this.parseBooleanEnv('MINIO_USE_SSL', false);
    this.bucketName = this.configService.get<string>(
      'MINIO_BUCKET_NAME',
      'storage',
    );

    this.minioClient = new MinioClient({
      endPoint: this.endpoint,
      port: this.port,
      useSSL: this.useSSL,
      accessKey,
      secretKey,
    });
  }

  /**
   * Converte uma variável de ambiente para número
   */
  private parseIntEnv(key: string, defaultValue: number): number {
    const value = this.configService.get<string>(key);
    if (!value) return defaultValue;
    const parsed = Number(value);
    return isNaN(parsed) ? defaultValue : parsed;
  }

  /**
   * Converte uma variável de ambiente para boolean de forma robusta
   * Aceita: true, 1, yes, on (case insensitive) como true
   * Qualquer outro valor é considerado false
   */
  private parseBooleanEnv(key: string, defaultValue: boolean): boolean {
    const value = this.configService.get<string>(key);
    if (!value) return defaultValue;

    const normalizedValue = value.toLowerCase().trim();
    return ['true', '1', 'yes', 'on'].includes(normalizedValue);
  }

  /**
   * Hook executado na inicialização do módulo
   * Cria o bucket automaticamente se não existir
   */
  async onModuleInit() {
    await this.ensureBucketExists();
  }

  /**
   * Garante que o bucket existe, criando-o se necessário
   */
  private async ensureBucketExists(): Promise<void> {
    try {
      const bucketExists = await this.minioClient.bucketExists(this.bucketName);

      if (!bucketExists) {
        await this.minioClient.makeBucket(this.bucketName, 'us-east-1');
        console.log(
          `✅ Bucket "${this.bucketName}" criado com sucesso no MinIO`,
        );

        // Definir política pública de leitura para o bucket
        const policy = {
          Version: '2012-10-17',
          Statement: [
            {
              Effect: 'Allow',
              Principal: { AWS: ['*'] },
              Action: ['s3:GetObject'],
              Resource: [`arn:aws:s3:::${this.bucketName}/*`],
            },
          ],
        };

        await this.minioClient.setBucketPolicy(
          this.bucketName,
          JSON.stringify(policy),
        );
        console.log(
          `✅ Política de leitura pública configurada para "${this.bucketName}"`,
        );
      } else {
        console.log(`✅ Bucket "${this.bucketName}" já existe no MinIO`);
      }
    } catch (error) {
      console.error('❌ Erro ao verificar/criar bucket no MinIO:', error);
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        data: 'Erro ao conectar com o serviço de armazenamento',
      });
    }
  }

  /**
   * Valida um arquivo de acordo com as opções fornecidas
   * Agora suporta apenas MultipartFile do @blazity/nest-file-fastify
   */
  private validateFile(
    file: UploadedFile,
    options: IFileValidationOptions,
  ): void {
    const mimetype = file.mimetype;
    // Para MultipartFile do blazity, não temos tamanho diretamente,
    // mas a validação de tamanho será feita pelo interceptor

    // Validar tipo MIME
    if (!options.allowedMimeTypes.includes(mimetype)) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.BAD_REQUEST,
        data: `Tipo de arquivo não permitido. Apenas ${options.allowedMimeTypes.join(', ')} são aceitos.`,
      });
    }
  }

  /**
   * Gera um nome único para o arquivo mantendo a extensão original
   * Agora trabalha com MemoryStorageFile do @blazity/nest-file-fastify
   */
  private generateUniqueFilename(
    file: UploadedFile,
    folderPrefix: string,
  ): string {
    // MemoryStorageFile não tem filename, então usamos uma extensão padrão
    // baseado no mimetype
    let extension = 'jpg';
    if (file.mimetype === 'image/png') extension = 'png';
    if (file.mimetype === 'image/webp') extension = 'webp';
    if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/jpg')
      extension = 'jpg';

    const cleanFolderPrefix = folderPrefix.endsWith('/')
      ? folderPrefix
      : `${folderPrefix}/`;
    return `${cleanFolderPrefix}${generateUuidV7()}.${extension}`;
  }

  /**
   * Salva arquivos genéricos com opções de validação
   * Suporta tanto MultipartFile quanto Express.Multer.File
   * @param files Array de arquivos (MultipartFile ou Express.Multer.File)
   * @param options Opções de upload incluindo validação e pasta de destino
   * @returns Array com informações dos arquivos salvos
   */
  async saveFiles(
    files: UploadedFile[],
    options: IFileUploadOptions,
  ): Promise<IStoredFile[]> {
    const { validationOptions, folderPrefix } = options;

    // Validar quantidade de arquivos
    if (files.length > validationOptions.maxFiles) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.BAD_REQUEST,
        data: `Máximo de ${validationOptions.maxFiles} arquivos permitidos`,
      });
    }

    // Validar se há arquivos
    if (files.length === 0) {
      return [];
    }

    const storedFiles: IStoredFile[] = [];
    const uploadedFilenames: string[] = [];

    try {
      for (const file of files) {
        // Validar arquivo
        this.validateFile(file, validationOptions);

        // Obter o buffer do arquivo (MemoryStorageFile já tem buffer)
        const buffer = file.buffer;

        // Gerar nome único (usar fieldname como fallback para filename)
        const uniqueFilename = this.generateUniqueFilename(file, folderPrefix);

        // Upload para MinIO
        await this.minioClient.putObject(
          this.bucketName,
          uniqueFilename,
          buffer,
          buffer.length,
          {
            'Content-Type': file.mimetype,
          },
        );

        uploadedFilenames.push(uniqueFilename);

        // Gerar URL do arquivo
        const url = await this.getFileUrl(uniqueFilename);

        storedFiles.push({
          filename: uniqueFilename,
          path: uniqueFilename,
          url,
          size: buffer.length,
          mimetype: file.mimetype,
        });
      }

      return storedFiles;
    } catch (error) {
      // Rollback: deletar arquivos já enviados em caso de erro
      await this.rollbackUploadedFiles(uploadedFilenames);
      throw error;
    }
  }

  /**
   * Rollback para deletar arquivos enviados em caso de erro
   */
  private async rollbackUploadedFiles(
    uploadedFilenames: string[],
  ): Promise<void> {
    try {
      for (const filename of uploadedFilenames) {
        await this.minioClient.removeObject(this.bucketName, filename);
        console.log(`🔄 Rollback: arquivo ${filename} removido do MinIO`);
      }
    } catch (rollbackError) {
      console.error('❌ Erro no rollback de arquivos:', rollbackError);
    }
  }

  /**
   * Obtém URL pública de um arquivo
   */
  async getFileUrl(filename: string): Promise<string> {
    try {
      // Gerar URL pré-assinada válida por 7 dias
      return await this.minioClient.presignedGetObject(
        this.bucketName,
        filename,
        7 * 24 * 60 * 60, // 7 dias
      );
    } catch (error) {
      console.error(`❌ Erro ao gerar URL para ${filename}:`, error);
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        data: 'Erro ao gerar URL do arquivo',
      });
    }
  }

  /**
   * Obtém stream de download de um arquivo
   */
  async downloadFile(filename: string): Promise<NodeJS.ReadableStream> {
    try {
      return await this.minioClient.getObject(this.bucketName, filename);
    } catch (error) {
      console.error(`❌ Erro ao baixar ${filename}:`, error);
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: 'Arquivo não encontrado',
      });
    }
  }

  /**
   * Deleta um arquivo
   */
  async deleteFile(filename: string): Promise<void> {
    try {
      await this.minioClient.removeObject(this.bucketName, filename);
      console.log(`🗑️ Arquivo ${filename} deletado do MinIO`);
    } catch (error) {
      console.error(`❌ Erro ao deletar ${filename}:`, error);
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        data: 'Erro ao deletar arquivo',
      });
    }
  }

  /**
   * Deleta múltiplos arquivos
   */
  async deleteFiles(filenames: string[]): Promise<void> {
    const deletePromises = filenames.map((filename) =>
      this.deleteFile(filename).catch((error) => {
        console.error(`❌ Falha ao deletar ${filename}:`, error);
        // Não falhar a operação toda se um arquivo não puder ser deletado
        return null;
      }),
    );

    await Promise.all(deletePromises);
    console.log(
      `🗑️ Tentativa de deletar ${filenames.length} arquivos concluída`,
    );
  }

  /**
   * Lista arquivos em uma pasta específica
   */
  async listFiles(folderPrefix: string): Promise<string[]> {
    try {
      const stream = this.minioClient.listObjects(
        this.bucketName,
        folderPrefix,
        true,
      );
      const files: string[] = [];

      return new Promise((resolve, reject) => {
        stream.on('data', (obj) => {
          if (obj.name) {
            files.push(obj.name);
          }
        });

        stream.on('error', (error) => {
          reject(error);
        });

        stream.on('end', () => {
          resolve(files);
        });
      });
    } catch (error) {
      console.error(`❌ Erro ao listar arquivos em ${folderPrefix}:`, error);
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        data: 'Erro ao listar arquivos',
      });
    }
  }
}
