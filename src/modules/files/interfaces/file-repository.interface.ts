import type { IFileMetadata } from './file-metadata.interface';
import type { IFileResult } from './file-result.interface';

/**
 * Interface para repositório de arquivos
 * Segue Dependency Inversion Principle (DIP) - abstraindo implementação do MinIO
 * Segue Interface Segregation Principle (ISP) - métodos específicos e focados
 */
export interface IFileRepository {
  /**
   * Busca um arquivo pelo nome/path
   * @param filename Nome/path completo do arquivo (ex: "products/uuid.png")
   * @returns Promise com stream e metadados do arquivo
   * @throws CustomException se arquivo não for encontrado
   */
  findByFilename(filename: string): Promise<IFileResult>;

  /**
   * Verifica se um arquivo existe
   * @param filename Nome/path completo do arquivo
   * @returns Promise<boolean> indicando se o arquivo existe
   */
  exists(filename: string): Promise<boolean>;

  /**
   * Lista arquivos em uma pasta específica
   * @param folderPath Caminho da pasta (ex: "products/")
   * @returns Promise com array de metadados dos arquivos
   */
  listFiles(folderPath: string): Promise<IFileMetadata[]>;

  /**
   * Obtém metadados de um arquivo sem fazer download
   * @param filename Nome/path completo do arquivo
   * @returns Promise com metadados do arquivo
   */
  getMetadata(filename: string): Promise<IFileMetadata>;
}
