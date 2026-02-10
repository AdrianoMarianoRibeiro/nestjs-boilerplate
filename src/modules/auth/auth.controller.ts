import {
  Body,
  Controller,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import {
  ApiLogin,
  ApiLogout,
  ApiRefreshToken,
} from '../../common/decorators/docs/swagger/auth-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { AuthUser } from '../../common/decorators/user-auth.decorator';
import { UserEntity } from '../users/entities/user.entity';
import { LoginDto } from './dto/login.dto';
import { LogoutDto } from './dto/logout.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { LogoutResult } from './interfaces/logout-result.interface';
import { AuthMapper } from './mappers/auth.mapper';
import { LoginUseCase } from './use-cases/login.use-case';
import { LogoutUseCase } from './use-cases/logout.use-case';
import { RefreshTokenUseCase } from './use-cases/refresh-token.use-case';
import { ValidateUserUseCase } from './use-cases/validate-user.use-case';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly validateUserUseCase: ValidateUserUseCase,
    private readonly loginUseCase: LoginUseCase,
    private readonly refreshTokenUseCase: RefreshTokenUseCase,
    private readonly logoutUseCase: LogoutUseCase,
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

  @ApiLogout()
  @HttpCode(HttpStatus.OK)
  @Post('logout')
  async logout(
    @Body() _logoutDto: LogoutDto, // Body opcional para evitar erro 400
    @AuthUser() currentUser: UserEntity,
    @Headers('authorization') authorization: string,
  ) {
    // Extrair o token do header Authorization (remover 'Bearer ')
    const token = authorization?.replace(/^Bearer\s+/i, '').trim();

    // Executar o UseCase de logout
    const result = await this.logoutUseCase.execute(token, currentUser.id);

    // Retornar resposta formatada via Mapper
    return AuthMapper.toLogoutResponse(result);
  }
}
