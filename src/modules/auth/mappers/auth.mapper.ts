export abstract class AuthMapper {
  static toResponse(authResult: { accessToken: string }) {
    return {
      access_token: authResult.accessToken,
    };
  }
}
