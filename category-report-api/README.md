# Category Report API

API NestJS do projeto **category-report**: relatório de vendas por categoria e top produtos por categoria, a partir de pedidos pagos em um período.

A documentação completa do projeto — objetivo, regras, como subir o banco, seed, consultas, índice, resultados esperados e como rodar a API — está no [README da raiz do repositório](../README.md).

## Endpoints

- `GET /reports/categories?startDate=2026-10-01&endDate=2026-12-15`
- `GET /reports/top-products?startDate=2026-10-01&endDate=2026-12-15`

## Desenvolvimento

```bash
npm install
npm run start:dev
```

## Testes

```bash
npm test
```