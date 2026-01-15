"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const client_1 = require("@prisma/client");
const adapter_pg_1 = require("@prisma/adapter-pg");
const pg_1 = require("pg");
const bcrypt = __importStar(require("bcrypt"));
const uuid_util_1 = require("../src/common/utils/uuid.util");
const pool = new pg_1.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new adapter_pg_1.PrismaPg(pool);
const prisma = new client_1.PrismaClient({ adapter });
async function main() {
    console.log('Seeding database...');
    const permissions = [
        { uuid: (0, uuid_util_1.generateUuidV7)(), name: 'USERS_VIEW' },
        { uuid: (0, uuid_util_1.generateUuidV7)(), name: 'USERS_MANAGE' },
        { uuid: (0, uuid_util_1.generateUuidV7)(), name: 'PRODUCTS_VIEW' },
        { uuid: (0, uuid_util_1.generateUuidV7)(), name: 'PRODUCTS_MANAGE' },
        { uuid: (0, uuid_util_1.generateUuidV7)(), name: 'SALES_VIEW' },
        { uuid: (0, uuid_util_1.generateUuidV7)(), name: 'SALES_EXECUTE' },
        { uuid: (0, uuid_util_1.generateUuidV7)(), name: 'STOCK_MANAGE' },
        { uuid: (0, uuid_util_1.generateUuidV7)(), name: 'CASHIER_MANAGE' },
    ];
    for (const permission of permissions) {
        await prisma.permission.upsert({
            where: { name: permission.name },
            update: {},
            create: permission,
        });
    }
    const adminRole = await prisma.role.upsert({
        where: { name: 'ADMIN' },
        update: {
            permissions: {
                deleteMany: {},
                create: (await prisma.permission.findMany()).map((permission) => ({
                    permissionId: permission.id,
                })),
            },
        },
        create: {
            uuid: (0, uuid_util_1.generateUuidV7)(),
            name: 'ADMIN',
            permissions: {
                create: (await prisma.permission.findMany()).map((permission) => ({
                    permissionId: permission.id,
                })),
            },
        },
    });
    const operatorRole = await prisma.role.upsert({
        where: { name: 'OPERATOR' },
        update: {
            permissions: {
                deleteMany: {},
                create: (await prisma.permission.findMany({
                    where: {
                        name: {
                            in: [
                                'PRODUCTS_VIEW',
                                'SALES_EXECUTE',
                                'STOCK_MANAGE',
                                'USERS_VIEW',
                            ],
                        },
                    },
                })).map((p) => ({ permissionId: p.id })),
            },
        },
        create: {
            uuid: (0, uuid_util_1.generateUuidV7)(),
            name: 'OPERATOR',
            permissions: {
                create: (await prisma.permission.findMany({
                    where: {
                        name: {
                            in: [
                                'PRODUCTS_VIEW',
                                'SALES_EXECUTE',
                                'STOCK_MANAGE',
                                'USERS_VIEW',
                            ],
                        },
                    },
                })).map((p) => ({ permissionId: p.id })),
            },
        },
    });
    const hashedPassword = await bcrypt.hash('Senha123', 10);
    const adminUser = await prisma.user.upsert({
        where: { login: 'admin' },
        update: {
            password: hashedPassword,
            roles: {
                deleteMany: {},
                create: [{ roleId: adminRole.id }],
            },
        },
        create: {
            uuid: (0, uuid_util_1.generateUuidV7)(),
            name: 'Global Administrator',
            login: 'admin',
            password: hashedPassword,
            roles: {
                create: [{ roleId: adminRole.id }],
            },
        },
    });
    const operatorUser = await prisma.user.upsert({
        where: { login: 'operator' },
        update: {
            password: hashedPassword,
            roles: {
                deleteMany: {},
                create: [{ roleId: operatorRole.id }],
            },
        },
        create: {
            uuid: (0, uuid_util_1.generateUuidV7)(),
            name: 'Store Operator',
            login: 'operator',
            password: hashedPassword,
            roles: {
                create: [{ roleId: operatorRole.id }],
            },
        },
    });
    const expirationDate = new Date();
    expirationDate.setFullYear(expirationDate.getFullYear() + 1);
    await prisma.license.upsert({
        where: { key: 'ADMIN-LICENSE-KEY' },
        update: {
            userId: adminUser.id,
            expiresAt: expirationDate,
        },
        create: {
            uuid: (0, uuid_util_1.generateUuidV7)(),
            key: 'ADMIN-LICENSE-KEY',
            validityInDays: 365,
            expiresAt: expirationDate,
            userId: adminUser.id,
        },
    });
    await prisma.license.upsert({
        where: { key: 'OPERATOR-LICENSE-KEY' },
        update: {
            userId: operatorUser.id,
            expiresAt: expirationDate,
        },
        create: {
            uuid: (0, uuid_util_1.generateUuidV7)(),
            key: 'OPERATOR-LICENSE-KEY',
            validityInDays: 365,
            expiresAt: expirationDate,
            userId: operatorUser.id,
        },
    });
    console.log('Seeding complete!');
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map