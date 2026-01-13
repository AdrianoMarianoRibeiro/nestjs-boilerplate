"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('Seeding data...');
    const admin = await prisma.user.upsert({
        where: { login: 'admin' },
        update: {},
        create: {
            name: 'Global Administrator',
            login: 'admin',
            password: 'password123',
            role: 'ADMIN',
        },
    });
    const operator = await prisma.user.upsert({
        where: { login: 'operator' },
        update: {},
        create: {
            name: 'Store Operator',
            login: 'operator',
            password: 'password123',
            role: 'OPERATOR',
        },
    });
    const customer = await prisma.customer.upsert({
        where: { cpf: '12345678901' },
        update: {},
        create: {
            name: 'John Doe',
            cpf: '12345678901',
            phone: '11999999999',
            address: 'Evergreen Terrace, 742',
        },
    });
    const category = await prisma.category.upsert({
        where: { name: 'Shirts' },
        update: {},
        create: {
            name: 'Shirts',
        },
    });
    const product = await prisma.product.upsert({
        where: { barcode: '12345678' },
        update: {},
        create: {
            name: 'Black T-Shirt',
            salePrice: 49.9,
            costPrice: 20.0,
            categoryId: category.id,
            stockQuantity: 100,
            barcode: '12345678',
            internalCode: 'TSH001',
        },
    });
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);
    await prisma.license.create({
        data: {
            key: 'STORE-DEMO-60-DAYS',
            validityInDays: 30,
            expiresAt,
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