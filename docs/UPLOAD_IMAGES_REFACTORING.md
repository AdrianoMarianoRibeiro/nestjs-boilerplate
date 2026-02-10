# Refatoração do Sistema de Upload de Imagens para Produtos

## Resumo das Implementações

Este documento descreve as implementações realizadas para refatorar o sistema de armazenamento de arquivos, tornando-o genérico e implementando o upload de até 3 imagens para produtos.

## 🎯 Objetivos Alcançados

### ✅ MinIO Storage Service Genérico

- **Antes:** Método específico `saveProductImages()` vinculado apenas a produtos
- **Depois:** Método genérico `saveFiles()` que aceita opções de validação e pasta de destino
- **Benefício:** Reutilização do serviço para qualquer tipo de arquivo e contexto

### ✅ Validação Centralizada

- **Localização:** `src/modules/products/constants/product-image-validation.constants.ts`
- **Regras:** Máximo 3 imagens, 5MB cada, formatos JPG/JPEG/PNG/WEBP
- **Validação:** Movida do serviço de storage para o UseCase (responsabilidade correta)

### ✅ Clean Architecture Mantida

- **Controllers:** Apenas recebem dados e chamam UseCases
- **UseCases:** Contêm lógica de negócio e validação específica
- **Services:** Genéricos e reutilizáveis
- **Dependency Injection:** Interface `IStorageService` implementada pelo `MinioStorageService`

## 📁 Estrutura dos Arquivos Modificados/Criados

```
src/
├── common/
│   ├── interfaces/
│   │   └── storage.interface.ts                    # ✏️ Atualizado - Nova interface IFileUploadOptions
│   └── services/
│       └── minio-storage.service.ts               # ✏️ Refatorado - Método genérico saveFiles()
│
├── modules/products/
│   ├── constants/
│   │   └── product-image-validation.constants.ts   # 🆕 Novo - Constantes de validação
│   ├── decorators/
│   │   └── multipart-form-data.decorator.ts       # 🆕 Novo - Decorator para processar multipart
│   ├── pipes/
│   │   ├── create-product-form-data.pipe.ts       # 🆕 Novo - Pipe para validar form data
│   │   └── product-image-validation.pipe.ts       # 🆕 Novo - Pipe para validar imagens
│   ├── use-cases/
│   │   └── create-product.use-case.ts             # ✏️ Atualizado - Usa novo serviço genérico
│   ├── product.controller.ts                      # ✏️ Refatorado - Controller mais limpo
│   └── products.module.ts                         # ✏️ Atualizado - Injeção de dependência
│
└── docs/
    └── API_CLOTHING_STORE_UPLOAD_IMAGES.postman_collection.json  # 🆕 Collection Postman
```

## 🏗️ Arquitetura Implementada

### 1. Interface de Storage Genérica

```typescript
interface IFileUploadOptions {
  folderPrefix: string; // Ex: 'products', 'users', 'categories'
  validationOptions: {
    allowedMimeTypes: string[]; // Ex: ['image/jpeg', 'image/png']
    maxSizeInBytes: number; // Ex: 5 * 1024 * 1024 (5MB)
    maxFiles: number; // Ex: 3
  };
}
```

### 2. Injeção de Dependência

```typescript
// products.module.ts
providers: [
  MinioStorageService,
  {
    provide: 'IStorageService',
    useExisting: MinioStorageService,
  },
]

// create-product.use-case.ts
constructor(
  @Inject('IStorageService') private readonly storageService: IStorageService,
) {}
```

### 3. Validação por Contexto

```typescript
// Cada contexto define suas próprias regras
export const PRODUCT_IMAGE_VALIDATION: IFileUploadOptions = {
  folderPrefix: 'products',
  validationOptions: {
    allowedMimeTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
    maxSizeInBytes: 5 * 1024 * 1024, // 5MB
    maxFiles: 3,
  },
};
```

## 🔧 Funcionalidades Implementadas

### Upload de Imagens

- ✅ Máximo 3 imagens por produto (opcional)
- ✅ Formatos aceitos: JPG, JPEG, PNG, WEBP
- ✅ Tamanho máximo: 5MB por imagem
- ✅ Armazenamento no MinIO Object Storage
- ✅ URLs pré-assinadas com validade de 7 dias

### Validações

- ✅ Quantidade de arquivos
- ✅ Formato de arquivo (MIME type)
- ✅ Tamanho de arquivo
- ✅ Rollback automático em caso de erro

### Controller Limpo

- ✅ Decorator customizado para processar multipart/form-data
- ✅ Pipes para validação de dados e imagens
- ✅ Separação clara de responsabilidades

## 🧪 Testes (Postman)

### Collection Criada: `API_CLOTHING_STORE_UPLOAD_IMAGES.postman_collection.json`

**Cenários de Teste:**

1. ✅ Produto com 3 imagens (sucesso)
2. ✅ Produto sem imagens (sucesso - opcional)
3. ✅ Erro: Mais de 3 imagens (400 Bad Request)
4. ✅ Erro: Formato inválido (400 Bad Request)
5. ✅ Erro: Arquivo muito grande (400 Bad Request)

## 📖 Documentação Swagger

### Atualizada em: `src/common/decorators/docs/swagger/products.decorator.ts`

- ✅ Instruções detalhadas sobre upload de imagens
- ✅ Exemplos de uso com cURL
- ✅ Especificação dos formatos aceitos
- ✅ Limites de tamanho e quantidade
- ✅ Códigos de erro específicos

## ⚡ Benefícios da Refatoração

### 1. **Reutilização**

- Serviço genérico pode ser usado para avatars, categorias, etc.
- Interface padronizada para qualquer tipo de arquivo

### 2. **Manutenibilidade**

- Validações centralizadas em constantes
- Fácil alteração de regras sem tocar no código core

### 3. **Testabilidade**

- Injeção de dependência permite mock do storage
- Pipes isolados podem ser testados individualmente

### 4. **Escalabilidade**

- Fácil trocar MinIO por S3, Google Cloud, etc.
- Suporte a novos tipos de arquivo sem reescrita

### 5. **Clean Architecture**

- SOLID principles mantidos
- Separação clara de responsabilidades
- DRY (Don't Repeat Yourself) aplicado

## 🚀 Como Usar

### 1. Para Produtos (Implementado)

```bash
curl -X POST "http://localhost:3335/api/v1/products" \
  -H "Authorization: Bearer SEU_TOKEN" \
  -F "name=Produto Teste" \
  -F "salePrice=50.00" \
  -F "costPrice=25.00" \
  -F "categoryId=uuid-categoria" \
  -F "images=@foto1.jpg" \
  -F "images=@foto2.png"
```

### 2. Para Outros Contextos (Futuro)

```typescript
// Exemplo para avatars de usuários
const USER_AVATAR_VALIDATION: IFileUploadOptions = {
  folderPrefix: 'users/avatars',
  validationOptions: {
    allowedMimeTypes: ['image/jpeg', 'image/png'],
    maxSizeInBytes: 2 * 1024 * 1024, // 2MB
    maxFiles: 1, // Apenas 1 avatar
  },
};
```

## 🎉 Conclusão

A refatoração foi realizada com sucesso, mantendo a excelência técnica e seguindo rigorosamente os princípios definidos no AGENTS.md:

- ✅ Clean Architecture mantida
- ✅ Princípios SOLID aplicados
- ✅ Nomenclatura consistente (*UseCase, *Service, \*Mapper)
- ✅ Injeção de dependência usada corretamente
- ✅ Documentação em português brasileiro
- ✅ Swagger atualizado com exemplos detalhados
- ✅ Collection Postman para testes práticos

O sistema está pronto para produção e pode ser facilmente estendido para outros contextos de upload de arquivos.
