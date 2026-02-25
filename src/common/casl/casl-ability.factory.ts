import { AbilityBuilder, PureAbility } from '@casl/ability';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/database/prisma.service';
import type { UserPayload } from '@/common/auth/jwt.strategy';
import type { AppAbility } from './app-ability';

@Injectable()
export class CaslAbilityFactory {
  constructor(private prisma: PrismaService) {}

  async createForUser(user: UserPayload): Promise<AppAbility> {
    const { can, build } = new AbilityBuilder<AppAbility>(PureAbility);

    const dbUser = await this.prisma.user.findUnique({
      where: { id: user.sub },
      include: {
        roles: {
          include: {
            role: {
              include: {
                permissions: { include: { permission: true } },
              },
            },
          },
        },
      },
    });

    if (!dbUser) {
      return build();
    }

    const seen = new Set<string>();
    for (const { role } of dbUser.roles) {
      for (const { permission } of role.permissions) {
        const key = `${permission.action}:${permission.subject}`;
        if (seen.has(key)) continue;
        seen.add(key);
        can(permission.action, permission.subject);
      }
    }

    return build();
  }
}
