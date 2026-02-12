export abstract class RegexUtil {
  static replaceSpaceWith(value: string, replace: string): string {
    return value.replace(/\s+/g, replace);
  }

  static removeAccents(value: string): string {
    return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  static removeSpecialCharactersAndParentheses(value: string): string {
    // Primeiro substitui Ç por C e ç por c
    const valueWithoutCedilla = value.replace(/Ç/g, 'C').replace(/ç/g, 'c');

    // Depois remove os caracteres especiais como antes
    return valueWithoutCedilla.replace(/[^\w\s]/g, '');
  }

  static unmask(value: string): string {
    return value.replace(/\D/g, '');
  }

  static removeCharacters(value: string, replace: string = '_'): string {
    // Primeiro substitui Ç por C e ç por c
    const valueWithoutCedilla = value.replace(/Ç/g, 'C').replace(/ç/g, 'c');

    const regex = /[^\w\s]|[\s\\/|]/g;
    return valueWithoutCedilla.replace(regex, replace);
  }

  /**
   * Remove todos os caracteres não numéricos de uma string
   * @param value String que será limpa
   * @returns String contendo apenas números
   */
  static removeCharactersPhone(value: string): string {
    if (!value) return '';
    return value.replace(/\D/g, '');
  }
}
