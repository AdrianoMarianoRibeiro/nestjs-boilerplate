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
exports.CustomerRepository = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../common/prisma/prisma.service");
const customer_entity_1 = require("../entities/customer.entity");
let CustomerRepository = class CustomerRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(data) {
        const customer = await this.prisma.customer.create({
            data,
        });
        return new customer_entity_1.CustomerEntity({
            ...customer,
            phone: customer.phone ?? undefined,
            cpf: customer.cpf ?? undefined,
            address: customer.address ?? undefined,
        });
    }
    async findAll() {
        const customers = await this.prisma.customer.findMany({
            where: { deletedAt: null },
        });
        return customers.map((customer) => new customer_entity_1.CustomerEntity({
            ...customer,
            phone: customer.phone ?? undefined,
            cpf: customer.cpf ?? undefined,
            address: customer.address ?? undefined,
        }));
    }
    async findById(id) {
        const customer = await this.prisma.customer.findUnique({
            where: { id, deletedAt: null },
        });
        return customer
            ? new customer_entity_1.CustomerEntity({
                ...customer,
                phone: customer.phone ?? undefined,
                cpf: customer.cpf ?? undefined,
                address: customer.address ?? undefined,
            })
            : null;
    }
    async findByUuid(uuid) {
        const customer = await this.prisma.customer.findUnique({
            where: { uuid, deletedAt: null },
        });
        return customer
            ? new customer_entity_1.CustomerEntity({
                ...customer,
                phone: customer.phone ?? undefined,
                cpf: customer.cpf ?? undefined,
                address: customer.address ?? undefined,
            })
            : null;
    }
    async findByCpf(cpf) {
        const customer = await this.prisma.customer.findUnique({
            where: { cpf, deletedAt: null },
        });
        return customer
            ? new customer_entity_1.CustomerEntity({
                ...customer,
                phone: customer.phone ?? undefined,
                cpf: customer.cpf ?? undefined,
                address: customer.address ?? undefined,
            })
            : null;
    }
    async update(uuid, data) {
        const customer = await this.prisma.customer.update({
            where: { uuid, deletedAt: null },
            data,
        });
        return new customer_entity_1.CustomerEntity({
            ...customer,
            phone: customer.phone ?? undefined,
            cpf: customer.cpf ?? undefined,
            address: customer.address ?? undefined,
        });
    }
    async delete(uuid) {
        await this.prisma.customer.update({
            where: { uuid },
            data: { deletedAt: new Date() },
        });
    }
};
exports.CustomerRepository = CustomerRepository;
exports.CustomerRepository = CustomerRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CustomerRepository);
//# sourceMappingURL=customer.repository.js.map