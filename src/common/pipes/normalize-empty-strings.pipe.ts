import { ArgumentMetadata, Injectable, PipeTransform } from '@nestjs/common';

@Injectable()
export class NormalizeEmptyStringsPipe implements PipeTransform {
  transform(value: unknown, _metadata: ArgumentMetadata): unknown {
    return this.normalize(value);
  }

  private normalize(value: unknown, key?: string): unknown {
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

      for (const [key, item] of Object.entries(
        value as Record<string, unknown>,
      )) {
        normalizedObject[key] = this.normalize(item, key);
      }

      return normalizedObject;
    }

    return value;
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
