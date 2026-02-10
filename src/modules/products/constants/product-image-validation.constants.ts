import type { IFileUploadOptions } from '../../../common/interfaces/storage.interface';

/**
 * Constantes para validação de imagens de produtos
 * Centraliza as regras de negócio específicas para imagens de produtos
 */
export const PRODUCT_IMAGE_VALIDATION: IFileUploadOptions = {
  folderPrefix: 'products',
  validationOptions: {
    allowedMimeTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
    maxSizeInBytes: 5 * 1024 * 1024, // 5MB
    maxFiles: 3, // Máximo 3 imagens por produto
  },
};

/**
 * Mensagens de erro específicas para validação de imagens de produtos
 */
export const PRODUCT_IMAGE_ERROR_MESSAGES = {
  TOO_MANY_FILES: 'Máximo de 3 imagens permitidas por produto',
  INVALID_FILE_TYPE:
    'Apenas imagens nos formatos JPEG, JPG, PNG e WebP são permitidas',
  FILE_TOO_LARGE: 'Imagem muito grande. Tamanho máximo: 5MB',
} as const;
