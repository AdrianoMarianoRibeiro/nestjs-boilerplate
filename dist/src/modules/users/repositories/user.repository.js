"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserRepository = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../common/prisma/prisma.service");
const user_entity_1 = require("../entities/user.entity");
let UserRepository = class UserRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(data) {
        const user = await this.prisma.user.create({
            data: {
                ...data,
                roles: {
                    create: {
                        role: {
                            connect: { name: 'OPERATOR' },
                        },
                    },
                },
            },
            include: {
                roles: {
                    include: {
                        role: true,
                    },
                },
            },
        });
        return new user_entity_1.UserEntity(user);
    }
    async findAll() {
        const users = await this.prisma.user.findMany({
            where: { deletedAt: null },
            include: {
                roles: {
                    include: {
                        role: true,
                    },
                },
            },
        });
        return users.map((user) => new user_entity_1.UserEntity(user));
    }
    async findById(id) {
        const user = await this.prisma.user.findUnique({
            where: { id, deletedAt: null },
            include: {
                roles: {
                    include: {
                        role: {
                            include: {
                                permissions: {
                                    include: {
                                        permission: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
        });
        return user ? new user_entity_1.UserEntity(user) : null;
    }
    async findByUuid(uuid) {
        const user = await this.prisma.user.findUnique({
            where: { uuid, deletedAt: null },
            include: {
                roles: {
                    include: {
                        role: {
                            include: {
                                permissions: {
                                    include: {
                                        permission: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
        });
        return user ? new user_entity_1.UserEntity(user) : null;
    }
    async findByLogin(login) {
        const user = await this.prisma.user.findUnique({
            where: { login, deletedAt: null },
            include: {
                roles: {
                    include: {
                        role: {
                            include: {
                                permissions: {
                                    include: {
                                        permission: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
        });
        return user ? new user_entity_1.UserEntity(user) : null;
    }
    async update(uuid, data) {
        const user = await this.prisma.user.update({
            where: { uuid, deletedAt: null },
            data,
            include: {
                roles: {
                    include: {
                        role: true,
                    },
                },
            },
        });
        return new user_entity_1.UserEntity(user);
    }
    async delete(uuid) {
        await this.prisma.user.update({
            where: { uuid },
            data: { deletedAt: new Date() },
        });
    }
};
exports.UserRepository = UserRepository;
exports.UserRepository = UserRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], UserRepository);
//# sourceMappingURL=user.repository.js.map