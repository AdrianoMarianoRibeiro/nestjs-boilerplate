import { ArgumentMetadata, Injectable, PipeTransform } from '@nestjs/common';

@Injectable()
export class NormalizeEmptyStringsPipe implements PipeTransform {
  transform(value: unknown, _metadata: ArgumentMetadata): unknown {
    return this.normalize(value);
  }

  private normalize(value: unknown, key?: string): unknown {
    // Não alterar streams e buffers (upload de arquivos)
    if (value === null || value === undefined) return value;
    if (Buffer.isBuffer(value)) return value;
    if (this.isStream(value)) return value;
    if (this.isFileLike(value)) return value;

    if (typeof value === 'string') {
      const trimmed = value.trim();

      if (trimmed === '') {
        return null;
      }

      if (key && this.shouldUnmask(key)) {
        return trimmed.replace(/\D+/g, '');
      }

      return trimmed;
    }

    if (Array.isArray(value)) {
      return value.map((item) => this.normalize(item));
    }

    if (value && typeof value === 'object') {
      const normalizedObject: Record<string, unknown> = {};

      for (const [entryKey, item] of Object.entries(
        value as Record<string, unknown>,
      )) {
        normalizedObject[entryKey] = this.normalize(item, entryKey);
      }

      return normalizedObject;
    }

    return value;
  }

  private isStream(value: unknown): boolean {
    return (
      typeof value === 'object' &&
      value !== null &&
      typeof (value as { pipe?: unknown }).pipe === 'function'
    );
  }

  private isFileLike(value: unknown): boolean {
    if (!value || typeof value !== 'object') return false;
    const obj = value as Record<string, unknown>;
    // Objeto de arquivo multipart (ex.: fastify-multipart): stream ou .file (stream)
    if (this.isStream(obj)) return true;
    if (typeof obj.file !== 'undefined' && this.isStream(obj.file)) return true;
    return false;
  }

  private shouldUnmask(propertyKey: string): boolean {
    const normalizedKey = propertyKey.toLowerCase();

    return (
      normalizedKey.includes('cpf') ||
      normalizedKey.includes('cnpj') ||
      normalizedKey.includes('phone') ||
      normalizedKey.includes('telefone') ||
      normalizedKey.includes('document') ||
      normalizedKey.includes('documento') ||
      normalizedKey.includes('cep') ||
      normalizedKey.includes('zipcode') ||
      normalizedKey.includes('postalcode') ||
      normalizedKey.includes('whatsapp')
    );
  }
}
