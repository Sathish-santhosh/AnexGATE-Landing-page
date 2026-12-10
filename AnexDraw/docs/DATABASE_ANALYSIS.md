# Database Analysis

## Findings
The `drawio-dev` Java project **does not use any relational or NoSQL database**.

- **No SQL schemas, JPA entities, DAOs, or migrations exist** in `src/main/server/` or `src/main/webapp/WEB-INF/`.
- **Ephemeral State**: Handled by `CacheFacade.java` (JCache / Ehcache 3.8.1 with 300-second expiry, or optional Memcached via `DRAWIO_MEMCACHED_ENDPOINT`) solely for storing short-lived OAuth2 `auth-state` CSRF tokens.
- **Persistent Client State**: Stored in browser `HttpOnly` cookies (`auth-token<clientId>` with 1-year `Max-Age=31536000`).

## Migration Equivalent
- No ORM (Prisma/TypeORM/Mongoose) is needed.
- Replace `CacheFacade` with a clean TypeScript `TtlCache` class (in-memory `Map` with 300s TTL and periodic cleanup).
