import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import {
  ApiLogin,
  ApiRefreshToken,
} from '../../common/decorators/docs/swagger/auth-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { AuthUser } from '../../common/decorators/user-auth.decorator';
import { UserEntity } from '../users/entities/user.entity';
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
  logout(@AuthUser() currentUser: UserEntity) {
    return {
      message: 'Logout realizado com sucesso',
      user: {
        login: currentUser.login,
        name: currentUser.name,
      },
    };
  }
}
