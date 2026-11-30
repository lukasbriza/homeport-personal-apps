# NestJS conventions

Read with `coding-conventions` (base). Applies to `apps/*` Nest apps. CommonJS; `nest build` -> `build/`.

## Module structure

One feature = one module folder under `src/modules/<feature>/`:

```
src/modules/users/
  users.module.ts      # @Module wiring
  users.controller.ts  # HTTP layer — thin
  users.service.ts     # business logic — @Injectable
  dto/                 # request/response DTOs
```

`app.module.ts` imports feature modules. `main.ts` bootstraps (Swagger + `app.listen`).

## Classes, not arrow consts

Nest need decorated **classes**. This is base skill's `class` exception. Providers/controllers = classes with **method** members (`getHello(): string {}`), not arrow-property fields. Deps via constructor injection: `constructor(private readonly usersService: UsersService) {}`.

```ts
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  findAll(): Promise<UserDto[]> {
    return this.usersService.findAll()
  }
}
```

- Controllers thin: validate, delegate to service, shape response. No business logic.
- Services own logic + data access. Keep injectable, unit-testable.

## DTOs & validation

- One `class` DTO per request/response shape in `dto/`. Validate with `class-validator` decorators.
- Enable global `ValidationPipe` (`whitelist: true`, `transform: true`).
- Annotate DTOs/endpoints with `@nestjs/swagger` decorators. Swagger served at `api/swagger`.

## Config

- Read env via `@nestjs/config` (`ConfigModule`/`ConfigService`), not raw `process.env`.

## Prisma (optional `--prisma` variant)

- `PrismaService extends PrismaClient` in **Global** `PrismaModule` (`src/modules/prisma/`). Inject `PrismaService`, never instantiate `PrismaClient` elsewhere.
- Prisma 7: driver adapter (`@prisma/adapter-pg` `PrismaPg`) wired in service. Connection URL from `prisma.config.ts`. Schema has **no `url`**.
- Client generated to `src/modules/prisma/generated`. Never edit. Run `pnpm prisma:generate` after schema change (also runs on `postinstall`).

## Tests

- `vitest` (`vitest.config.mjs`), specs under `test/`. Unit-test services by mocking injected deps.

## Common Mistakes

| Mistake | Instead |
|---|---|
| Business logic in controller | move to service |
| `new PrismaClient()` in module | inject `PrismaService` |
| Raw `process.env` | `ConfigService` |
| Untyped/unvalidated body | DTO class + `class-validator` |
| `url` in `schema.prisma` (v7) | `prisma.config.ts` + adapter |
| Editing prisma `generated/` | `pnpm prisma:generate` |