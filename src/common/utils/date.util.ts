import dayjs, { ManipulateType } from 'dayjs';

export abstract class DateUtil {
  static now(): Date {
    return new Date();
  }

  static customDate(custom: string): Date {
    return new Date(custom);
  }

  static format(format: string, date: Date = new Date()): string {
    return dayjs(date).format(format);
  }

  static formatDateTimePtBR(date: Date): string {
    return dayjs(date).format('DD/MM/YYYY HH:mm:ss');
  }

  static formatDateTimeEN(date: Date): string {
    return dayjs(date).format('YYYY-MM-DD HH:mm:ss');
  }

  static formatDatePtBR(date: Date): string {
    return dayjs(date).format('DD/MM/YYYY');
  }

  static formatTimePtBR(date: Date): string {
    return dayjs(date).format('HH:mm:ss');
  }

  static formatDateTimePtBRWithAs(date: Date): string {
    return dayjs(date).format('DD/MM/YYYY [às] HH:mm:ss');
  }

  static addMoreTime(
    time: number,
    manipulateType: ManipulateType,
    startOrEndOf?: string, // 'startOf' | 'endOf' | null
  ): Date {
    const date = dayjs(this.now()).add(time, manipulateType);

    if (!startOrEndOf) {
      return date.toDate();
    }

    if (startOrEndOf === 'startOf') {
      return date.startOf('day').toDate();
    }

    return date.endOf('day').toDate();
  }

  static addLessTime(
    time: number,
    manipulateType: ManipulateType,
    startOrEndOf?: string, // 'startOf' | 'endOf' | null
  ): Date {
    const date = dayjs(this.now()).subtract(time, manipulateType);

    if (!startOrEndOf) {
      return date.toDate();
    }

    if (startOrEndOf === 'startOf') {
      return date.startOf('day').toDate();
    }

    return date.endOf('day').toDate();
  }

  static addPeriod(manipulateType: ManipulateType, startOf: boolean): Date {
    return startOf
      ? dayjs().startOf(manipulateType).toDate()
      : dayjs().endOf(manipulateType).toDate();
  }

  // Função para obter o tempo de expiração
  static getExpirationTime(expirationTime: string | Date): number {
    const expirationDate = dayjs(expirationTime);
    const currentTime = dayjs();

    return expirationDate.diff(currentTime, 'minute');
  }

  static convertTimestamp(timestamp: number, format: string): string {
    return dayjs(timestamp).format(format);
  }
}
