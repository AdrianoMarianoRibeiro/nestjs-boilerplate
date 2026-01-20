import { IResponse } from '../interfaces';

export abstract class ResponseApiMapper {
  static toResponse<T>({
    statusCode,
    message,
    data,
  }: IResponse<T>): IResponse<T> {
    return {
      statusCode,
      message,
      data,
    };
  }
}
