/**
 * Interface para metadados de arquivo
 * Segue Interface Segregation Principle (ISP) - apenas dados essenciais
 */
export interface IFileMetadata {
  /**
   * Nome do arquivo no storage (path completo)
   * Exemplo: "products/019c4537-f2c9-7131.png"
   */
  filename: string;

  /**
   * Tipo MIME do arquivo
   * Exemplo: "image/png"
   */
  contentType: string;

  /**
   * Tamanho do arquivo em bytes (opcional)
   */
  size?: number;

  /**
   * Data de última modificação (opcional)
   */
  lastModified?: Date;
}
