export abstract class MaskUtil {
  static make(mask: string, value: string): string {
    value = value.replace(/\s/g, '');

    for (const char of value) {
      mask = mask.replace('#', char);
    }

    return mask;
  }

  static remove(value: string): string {
    return value.replace(/\D/g, '');
  }

  static hideCPF(cpf: string): string {
    return this.remove(cpf).replace(/\d{3}(\d{3})(\d{3})\d{2}/, '***.$1.$2-**');
  }
}
