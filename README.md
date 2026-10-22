# NestJS + Fastify Multi-Tenant (`Schema-per-Tenant`) WaaS Starter Kit

Bu proje, küçük işletmeler için **Website-as-a-Service (WaaS)** ve **Online Mağaza / Dijital Kimlik** platformu kurmak üzere [Mammetbay/NestJS-Starter-Kit](https://github.com/Mammetbay/NestJS-Starter-Kit) OOP mimarisi temel alınarak geliştirilmiştir.

## Öne Çıkan Mimari Özellikler
- **Fastify HTTP Motoru (`@nestjs/platform-fastify`):** Express'e kıyasla ~2-3 kat daha yüksek I/O performansı ve çok düşük RAM tüketimi (~80-100 MB).
- **Schema-per-Tenant Veri Tabanı İzolasyonu:**
  - `public` şemasında yalnızca merkezî platform tabloları (`tenants`, `users`) tutulur.
  - Her işletme için (`tenant_mmobile`, `tenant_ressam`, `tenant_salon`) izole bir PostgreSQL şeması otomatik oluşturulur.
  - Tek bir PostgreSQL bağlantı havuzu (Single Connection Pool) üzerinden `AsyncLocalStorage` ve `BaseTenantRepository<T>` ile `SET LOCAL search_path` kullanılarak sıfır bağlantı sızıntısıyla şema geçişi yapılır.
- **Modül Bazlı Yetkilendirme (`@RequireModule`):** Her işletmenin paketinde açık olan modüller (`CATALOG`, `ORDERS`, `QUOTES`, `DISCOUNTS`, `MENUS`, `LOCATIONS`) `ModuleAccessGuard` tarafından denetlenir.

## Hızlı Kurulum (Local)

```bash
# 1. Bağımlılıkları pnpm ile yükleyin
pnpm install

# 2. Ortam değişkenlerini kopyalayın
cp .env.example .env

# 3. PostgreSQL veritabanını Docker ile ayağa kaldırın (opsiyonel)
docker compose up -d

# 4. Geliştirme sunucusunu başlatın
pnpm run start:dev
```

Swagger API Dokümantasyonu: `http://localhost:3000/docs`

## Subdomain & Tenant Testi
İstek gönderirken:
1. Subdomain üzerinden: `http://m-mobile.store.com:3000/api/v1/products`
2. Veya HTTP Header üzerinden: `x-tenant-id: m-mobile` başlığı ekleyerek `http://localhost:3000/api/v1/products` adresine istek atabilirsiniz.
