import { Injectable } from "@nestjs/common";
import { AbilityBuilder, createMongoAbility } from "@casl/ability";
import { PrismaService } from "@/database/prisma.service";
import { AppAbility } from "./casl.types";
import { Action } from "./actions.enum";

@Injectable()
export class CaslAbilityFactory {
  constructor(private prisma: PrismaService) {}

  async createForUser(userId: string): Promise<AppAbility> {
    const user = await this.prisma.user.findFirst({
      where: {
        id: userId,
        deletedAt: null,
        role: { deletedAt: null },
      },
      include: {
        role: {
          include: {
            permissions: {
              include: { permission: true },
            },
          },
        },
      },
    });

    const { can, build } = new AbilityBuilder<AppAbility>(createMongoAbility);

    if (!user || !user.isActive) {
      return build();
    }

    for (const rolePermission of user.role.permissions) {
      const { action, subject } = rolePermission.permission;
      can(action as Action, subject as any);
    }

    return build();
  }
}
