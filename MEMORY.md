# WaaS Platform — Backend API Memory & Implementation Guide

> Bu dosya, `NestJS-MultiTenant-Starter-Kit` projesinin teknik mimarisini, kurallarını, tamamlanmış endpoint'lerini ve yapılacak işlerini içerir. Yeni bir oturumda backend üzerinde çalışırken bu rehber esas alınır.

---

## 1. Temel Teknoloji Yığını & Sunucu Kuralları
- **Framework:** NestJS v11 + Fastify (`@nestjs/platform-fastify`), TypeScript.
- **Veritabanı:** PostgreSQL + TypeORM (OOP repository pattern, `0.3.x`).
- **Paket Yöneticisi:** `pnpm`. (Asla `npm` veya `yarn` kullanılmaz; klasör taşındığında `$env:CI="true"; pnpm install --offline` kullanılır).
- **Mimarî Yaklaşım:** **Schema-per-Tenant** (Her işletme için ayrı PostgreSQL şeması).
- **Medya Depolama:** MinIO (S3-uyumlu nesne depolama).
- **Canlı Dağıtım:** Heroku API (`https://waas-api-demo-e67aa57945a7.herokuapp.com/api/v1`) + Heroku PostgreSQL.

---

## 2. Veritabanı ve Şema Mimarisi

### `public` Şeması (Platform Düzeyi)
- `public.tenants`: Mağazanın `id`, `business_name`, `subdomain`, `custom_domain`, `schema_name`, `business_type`, `active_modules` (JSONB), `monthly_fee`, `status`, `schema_version`.
- `public.users`: Platform süper adminleri, mağaza adminleri (`tenant_id` FK) ve mağaza personeli.
- `public.tenant_applications`: Web sitesi açılış sayfasından gelen müşteri ön kayıt başvuruları.

### `tenant_<subdomain>` Şemaları (İşletme Düzeyi)
Her yeni mağaza açıldığında izole şeması oluşturulur ve `src/_tenancy/migrations/` altındaki tüm versiyonlu migration'lar çalıştırılır:
1. `storefront_settings`: Mağaza adı, slogan, logo URL, birincil/vurgu tema renkleri, WhatsApp sipariş numarası, Instagram.
2. `categories`: Ürün reyonları ve kategorileri (`slug`, `name`, `description`).
3. `products`: Ürün kataloğu (`price`, `stock`, `is_quote_only`, `attributes` JSONB).
4. `discounts`: İndirim kuponları ve kampanyaları (`code`, `discount_type`, `value`, `start_date`, `end_date`).
5. `customers`: Telefon bazlı tekil müşteri kaydı (`phone` UNIQUE, `full_name`, `address`).
6. `orders`: Müşteri siparişleri (`customer_id` FK, `total_amount`, `delivery_type`, `status`, `shipping_address`).
7. `order_items`: Sipariş satırları (`order_id` FK, `product_id` FK, `quantity`, `unit_price`).
8. `quotes`: Özel fiyat teklifi talepleri (`product_id` FK, `customer_name`, `requested_dimensions`, `custom_notes`, `offered_price`, `admin_reply`, `status`).
9. `gallery`: Sanatçı portfolyosu ve sergi eserleri (`imageUrl`, `category`, `tags`, `isFeatured`, `displayOrder`).
10. `media`: MinIO dosya yükleme ve metadata takibi (`file_key`, `mime_type`, `size`, `entity_type`, `entity_id`).
11. `locations`, `menus`, `menu_products`, `product_locations`: Şube ve menü bazlı restoran/mağaza yönetimi.

---

## 3. Kodlama Kuralları & Güvenlik Kısıtlamaları

1. **Süper-Admin Kısıtlaması (Strict Rule):**
   - API veya arayüz üzerinden `SUPER_ADMIN` rolünde kullanıcı **oluşturulamaz veya yükseltilemez**.
   - `users.controller.ts` içinde `POST /users` ve `PATCH /users/:id` endpoint'leri `SUPER_ADMIN` rolü tespit ettiğinde `403 Forbidden` fırlatır.
   - Süper admin yalnızca sunucuda terminalden şu komutla oluşturulur:
     ```bash
     pnpm seed:superadmin [email] [password] [name]
     ```
2. **Tenant Repository Kuralı:**
   - Tenant şemasındaki tablolarda standart `@InjectRepository` **kullanılamaz**.
   - Servisler `BaseTenantRepository<T>` sınıfından türemeli veya sorgular `withTenantScope` altında çalıştırılmalıdır (`SET LOCAL search_path TO "tenant_<slug>", public`).
3. **Standart `BaseResponse`:**
   - Tüm controller endpoint'leri standart `BaseResponse.ok(data, message)` döndürür.
4. **Fastify Uyumluluğu:**
   - Express tipleri (`req.res`) import edilmez. `FastifyRequest` ve `FastifyReply` kullanılır.
5. **Modül ve Rol Koruması:**
   - Tenant bazlı endpoint'lerde `@UseGuards(TenantGuard, ModuleAccessGuard)` ve `@RequireModule(AppModulesEnum.<MODUL>)` zorunludur.
   - `CustomersController` tamamen `JwtAuthGuard` + `RolesGuard` korumalıdır; `MediaController` yükleme/listeleme/silme işlemleri `JwtAuthGuard` + `RolesGuard` korumalıdır.

---

## 4. Tamamlanan Modüller & Servisler

- `_tenancy/`:
  - `tenant.middleware.ts`: `x-tenant-id`, `x-custom-domain`, `*.store.com` subdomain veya `Host` (özel domain) üzerinden tenant çözümleme ve 60sn TTL önbellekleme.
  - `tenant-context.service.ts`: `AsyncLocalStorage` tabanlı tenant bağlamı.
  - `tenant-migration.service.ts`: Uygulama açılışında `custom_domain` kolon kontrolü ve otomatik migration çalıştırma + `POST /api/v1/tenants/migrate` desteği.
  - `migrations/`: `001-initial-schema`, `002-add-customers-table`, `003-add-media-table`.
- `tenants/`: Mağaza listeleme, oluşturma, özel domain (`customDomain`) atama, şema izolasyonu, modül açma/kapama (`PATCH /tenants/:id/modules/:module`).
- `users/`: Mağaza yöneticisi ve personel CRUD, mağaza atama, süper admin koruması.
- `auth/`: JWT access & refresh token login, `/auth/me` profili.
- `tenant-applications/`: Müşteri ön başvuruları ve tek tıkla şema + mağaza yöneticisi oluşturma (`POST /approve`).
- `products/` & `category/`: Nitelik (JSONB) destekli katalog yönetimi.
- `discounts/`: İndirim kuponları CRUD ve sepet tutarına göre kupon doğrulama (`GET /discounts/validate/:code`).
- `customers/`: Telefon bazlı CRM müşteri yönetimi (JWT + Rol korumalı).
- `orders/` & `order-items/`: Sipariş akışı, telefon bazlı müşteri otomatik upsert (`customers`).
- `quotes/`: Özel ölçü ve fiyat teklifi akışı (`PATCH /quotes/:id/reply`).
- `locations/` & `product-locations/`: Şube/depo lokasyonları ve şube bazlı ürün stok dağılımı.
- `menus/` & `menu-products/`: Restoran/kafe menü grupları ve ürün sıralaması.
- `gallery/`: Sanatçı eser ve portfolyo yönetimi.
- `storefront-settings/`: Tema renkleri, logo, WhatsApp numarası ayarları.
- `media/`: MinIO S3 upload ve presigned URL servisi (JWT + Rol korumalı).
- `health/`: Veritabanı ve servis sağlık kontrolü (`GET /api/v1/health`).

---

## 5. Doğrulama & Test Scriptleri

- `test/test-live-e2e.ts`: 14 adımlı uçtan uca canlı API testi (Başvuru -> Onay -> Tenant Şeması -> Ürün Ekleme -> Sipariş -> Teklif).
- `test/test-users-management.ts`: Kullanıcı CRUD ve Süper-Admin oluşturma engeli doğrulama testi.

---

## 6. Backend Yapılacaklar Listesi (To-Do)

- [x] **Özel Domain (Custom Domain) Mapping:** `tenants.custom_domain` alanına göre tenant context çözümleme ve otomatik şema kolonu oluşturma tamamlandı.
- [x] **Customers & Media Güvenlik Sertleştirmesi:** `CustomersController` ve `MediaController` JWT/Rol korumaları eklendi.
- [ ] **MinIO Entegrasyonunu Canlıya Alma:** Üretim sunucusunda MinIO container/bucket oluşturulup canlı S3 bağlantısının yapılması.
- [ ] **Ödeme Ağ Geçidi Entegrasyonu:** `orders` modülü için Iyzico veya PayTR webhook / callback dinleyicilerinin eklenmesi.
- [ ] **E-Posta / SMS Bildirimleri:** Yeni sipariş ve fiyat teklifi geldiğinde mağaza sahibine ve müşteriye otomatik e-posta/SMS gönderimi.
