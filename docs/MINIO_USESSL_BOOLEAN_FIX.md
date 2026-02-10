# Correção de Erro: MinIO useSSL Boolean Type

## Problema Identificado ❌

```
ERROR [ExceptionHandler] InvalidArgumentError: Invalid useSSL flag type : false, expected to be of type "boolean"
```

## Causa Raiz 🔍

O `ConfigService.get<boolean>()` do NestJS não converte automaticamente strings de variáveis de ambiente para o tipo boolean. Quando uma variável de ambiente contém `MINIO_USE_SSL=false`, ela é lida como string `"false"`, não como boolean `false`.

## Solução Implementada ✅

### 1. Funções Utilitárias Criadas

```typescript
// src/common/services/minio-storage.service.ts

/**
 * Converte uma variável de ambiente para número
 */
private parseIntEnv(key: string, defaultValue: number): number {
  const value = this.configService.get<string>(key);
  if (!value) return defaultValue;
  const parsed = Number(value);
  return isNaN(parsed) ? defaultValue : parsed;
}

/**
 * Converte uma variável de ambiente para boolean de forma robusta
 * Aceita: true, 1, yes, on (case insensitive) como true
 * Qualquer outro valor é considerado false
 */
private parseBooleanEnv(key: string, defaultValue: boolean): boolean {
  const value = this.configService.get<string>(key);
  if (!value) return defaultValue;

  const normalizedValue = value.toLowerCase().trim();
  return ['true', '1', 'yes', 'on'].includes(normalizedValue);
}
```

### 2. Correção no Constructor

**Antes:**

```typescript
this.port = this.configService.get<number>('MINIO_PORT', 9000);
this.useSSL = this.configService.get<boolean>('MINIO_USE_SSL', false);
```

**Depois:**

```typescript
this.port = this.parseIntEnv('MINIO_PORT', 9000);
this.useSSL = this.parseBooleanEnv('MINIO_USE_SSL', false);
```

### 3. Correção Adicional: Rota do FilesController

Durante o processo, também foi corrigido um erro de rota compatível com NestJS 11:

**Antes:**

```typescript
@Get(':filename(*)')  // Sintaxe antiga não suportada
```

**Depois:**

```typescript
@Get('*')  // Sintaxe compatível com path-to-regexp v8
```

## Resultado Final ✅

- ✅ Aplicação inicia sem erros de tipos
- ✅ MinIO Client é inicializado corretamente
- ✅ Todas as rotas são mapeadas com sucesso
- ✅ Código mais robusto com parsing de environment variables

## Variáveis de Ambiente Suportadas

A função `parseBooleanEnv()` aceita os seguintes valores como `true`:

- `"true"` (case insensitive)
- `"1"`
- `"yes"` (case insensitive)
- `"on"` (case insensitive)

Qualquer outro valor é interpretado como `false`.

## Exemplo de .env

```bash
MINIO_ENDPOINT="localhost"
MINIO_PORT=9000
MINIO_ACCESS_KEY="minioadmin"
MINIO_SECRET_KEY="minioadmin"
MINIO_USE_SSL=false          # Agora é parseado corretamente
MINIO_BUCKET_NAME="storage"
```

## Benefícios da Implementação

1. **Robustez**: Parsing explícito e seguro de environment variables
2. **Flexibilidade**: Suporta múltiplos formatos de valores boolean
3. **Manutenibilidade**: Funções reutilizáveis para parsing de configuração
4. **Compatibilidade**: Funciona com NestJS 11 e path-to-regexp v8

---

**Status:** ✅ **RESOLVIDO**  
**Data:** 09/02/2026  
**Arquiteto:** OpenCode AI
