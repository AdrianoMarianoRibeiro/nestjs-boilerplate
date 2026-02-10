import { FileEntity } from '../entities/file.entity';

/**
 * Mapper para transformar FileEntity em resposta HTTP
 * Segue Mapper Pattern - separação entre camada de domínio e apresentação
 * Segue Single Responsibility Principle - apenas transformação de dados
 */
export abstract class FileMapper {
  /**
   * Transforma FileEntity em objeto de resposta para API
   * Remove dados sensíveis e formata para apresentação
   */
  static toResponse(file: FileEntity) {
    return {
      filename: file.filename,
      publicUrl: file.publicUrl,
      contentType: file.contentType,
      size: file.size,
      lastModified: file.lastModified,
    };
  }

  /**
   * Transforma array de FileEntity em resposta de listagem
   */
  static toListResponse(files: FileEntity[]) {
    return {
      items: files.map((file) => this.toResponse(file)),
      total: files.length,
    };
  }

  /**
   * Transforma FileEntity em resposta simplificada (apenas metadados essenciais)
   * Útil para respostas que não precisam de todos os detalhes
   */
  static toSimpleResponse(file: FileEntity) {
    return {
      filename: file.filename,
      publicUrl: file.publicUrl,
      contentType: file.contentType,
    };
  }
}
