import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { Public } from '../../common/decorators/public.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { CustomException } from '../../common/exceptions/custom.exception';
import { ApiLogin } from '../../common/decorators/docs/swagger/login.decorator';
import { ApiRefreshToken } from '../../common/decorators/docs/swagger/refresh-token.decorator';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { AuthMapper } from './mappers/auth.mapper';
import { LoginUseCase } from './use-cases/login.use-case';
import { RefreshTokenUseCase } from './use-cases/refresh-token.use-case';
import { ValidateUserUseCase } from './use-cases/validate-user.use-case';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly validateUserUseCase: ValidateUserUseCase,
    private readonly loginUseCase: LoginUseCase,
    private readonly refreshTokenUseCase: RefreshTokenUseCase,
  ) {}

  @ApiLogin()
  @Public()
  @HttpCode(HttpStatus.OK)
  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    const user = await this.validateUserUseCase.execute(
      loginDto.login,
      loginDto.password,
    );
    if (!user) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.UNAUTHORIZED,
        data: 'Credenciais inválidas',
      });
    }
    const result = await this.loginUseCase.execute(user);
    return AuthMapper.toResponse(result);
  }

  @ApiRefreshToken()
  @Public()
  @HttpCode(HttpStatus.OK)
  @Post('refresh')
  async refresh(@Body() refreshTokenDto: RefreshTokenDto) {
    const result = await this.refreshTokenUseCase.execute(
      refreshTokenDto.refreshToken,
    );
    return AuthMapper.toResponse(result);
  }

  @HttpCode(HttpStatus.OK)
  @Post('logout')
  logout() {
    return {};
  }
}
