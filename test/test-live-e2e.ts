/**
 * Live End-to-End (E2E) Test Suite for Multi-Tenant WaaS Platform & Admin Panel API
 * Tests against live Heroku API: https://waas-api-demo-e67aa57945a7.herokuapp.com/api/v1
 */
export {};

const BASE_URL = process.env.API_URL || 'https://waas-api-demo-e67aa57945a7.herokuapp.com/api/v1';
const superAdminEmail = process.env.E2E_SUPERADMIN_EMAIL;
const superAdminPassword = process.env.E2E_SUPERADMIN_PASSWORD;
const demoPassword = process.env.E2E_DEMO_PASSWORD || superAdminPassword;

if (!superAdminEmail || !superAdminPassword) {
  throw new Error(
    'Missing required environment variables: E2E_SUPERADMIN_EMAIL and/or E2E_SUPERADMIN_PASSWORD',
  );
}

interface TestResult {
  name: string;
  passed: boolean;
  durationMs: number;
  error?: string;
  details?: any;
}

const results: TestResult[] = [];

async function runTest(name: string, fn: () => Promise<any>): Promise<any> {
  const start = Date.now();
  process.stdout.write(`⏳ TEST: ${name}... `);
  try {
    const data = await fn();
    const durationMs = Date.now() - start;
    console.log(`\x1b[32mPASSED\x1b[0m (${durationMs}ms)`);
    results.push({ name, passed: true, durationMs, details: data });
    return data;
  } catch (err: any) {
    const durationMs = Date.now() - start;
    console.log(`\x1b[31mFAILED\x1b[0m (${durationMs}ms)`);
    console.error(`   ❌ Error: ${err.message}`);
    results.push({ name, passed: false, durationMs, error: err.message });
    return null;
  }
}

async function request(path: string, options: RequestInit = {}) {
  const url = `${BASE_URL}${path}`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  const res = await fetch(url, {
    ...options,
    headers,
  });

  const json = await res.json().catch(() => null);

  if (!res.ok) {
    const errorMsg = json?.message || `HTTP ${res.status} ${res.statusText}`;
    throw new Error(Array.isArray(errorMsg) ? errorMsg.join(', ') : errorMsg);
  }

  // BaseResponse unwrap
  return json?.data !== undefined ? json.data : json;
}

async function main() {
  console.log('\n======================================================');
  console.log('🚀 LIVE MULTI-TENANT E2E TEST SUITE RUNNING');
  console.log(`🎯 Target API: ${BASE_URL}`);
  console.log('======================================================\n');

  let superAdminToken = '';
  const testSubdomain = `shop-${Date.now().toString().slice(-6)}`;
  const testEmail = `admin_${Date.now().toString().slice(-4)}@platform.com`;
  const testPassword = demoPassword;

  // TEST 1: Health check endpoint
  await runTest('1. Health Check (GET /health)', async () => {
    const res = await request('/health');
    if (!res.status && !res.database) {
      throw new Error('Health check response invalid');
    }
    return res;
  });

  // TEST 2: Register Initial Super-Admin OR Login if already exists
  await runTest('2. Super-Admin Authentication (Register or Login)', async () => {
    try {
      // Try register first (if platform is brand new)
      const reg = await request('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          fullName: 'Süper Admin Test',
          email: testEmail,
          password: testPassword,
        }),
      });
      superAdminToken = reg.accessToken;
      return { action: 'REGISTERED', user: reg.user };
    } catch (err: any) {
      if (err.message.includes('Platform is already initialized') || err.message.includes('already registered')) {
        // Platform is already initialized, try login with previously registered root admin or test user
        console.log('\n   ℹ️  (Platform already initialized with a Super-Admin, logging in...)');
        const login = await request('/auth/login', {
          method: 'POST',
          body: JSON.stringify({
            email: superAdminEmail,
            password: superAdminPassword,
          }),
        });
        superAdminToken = login.accessToken;
        return { action: 'LOGGED_IN', user: login.user };
      }
      throw err;
    }
  });

  // TEST 3: Super-Admin gets Platform Dashboard Metrics
  await runTest('3. Platform Dashboard Metrics (GET /dashboard/platform)', async () => {
    const res = await request('/dashboard/platform', {
      headers: { Authorization: `Bearer ${superAdminToken}` },
    });
    if (!res.tenants || res.revenue === undefined) {
      throw new Error('Invalid platform metrics structure');
    }
    return {
      totalTenants: res.tenants.total,
      activeTenants: res.tenants.active,
      mrr: res.revenue.monthlyRecurringRevenue,
    };
  });

  // TEST 4: Create New Tenant Store & Provision Isolated PostgreSQL Schema
  let createdTenant: any = null;
  await runTest(`4. Provision New Tenant Schema (POST /tenants -> ${testSubdomain})`, async () => {
    const tenant = await request('/tenants', {
      method: 'POST',
      headers: { Authorization: `Bearer ${superAdminToken}` },
      body: JSON.stringify({
        businessName: `Test Mağazası ${testSubdomain}`,
        subdomain: testSubdomain,
        businessType: 'ECOMMERCE_STORE',
        activeModules: ['STOREFRONT', 'CATALOG', 'ORDERS', 'QUOTES', 'GALLERY', 'DISCOUNTS'],
        ownerEmail: `owner@${testSubdomain}.com`,
        monthlyFee: 750,
      }),
    });
    createdTenant = tenant;
    if (!tenant.id || tenant.subdomain !== testSubdomain) {
      throw new Error('Tenant creation response invalid');
    }
    return {
      id: tenant.id,
      subdomain: tenant.subdomain,
      schemaName: tenant.schemaName,
      schemaVersion: tenant.schemaVersion,
    };
  });

  // TEST 5: Verify Tenant Listing (GET /tenants)
  await runTest('5. List Tenants (GET /tenants)', async () => {
    const tenants = await request('/tenants', {
      headers: { Authorization: `Bearer ${superAdminToken}` },
    });
    if (!Array.isArray(tenants)) throw new Error('Expected array of tenants');
    const found = tenants.find((t: any) => t.subdomain === testSubdomain);
    if (!found) throw new Error(`Newly created tenant ${testSubdomain} not found in list`);
    return { count: tenants.length, foundSubdomain: found.subdomain };
  });

  // Tenant-Scoped Headers for subsequent tests
  const tenantHeaders = {
    'x-tenant-id': testSubdomain,
    Authorization: `Bearer ${superAdminToken}`,
  };

  // TEST 6: Create Category in Tenant Schema (POST /category)
  let createdCategory: any = null;
  await runTest('6. Tenant Category Creation (POST /category)', async () => {
    const cat = await request('/category', {
      method: 'POST',
      headers: tenantHeaders,
      body: JSON.stringify({
        name: 'Elektronik & Aksesuar',
        slug: 'elektronik-aksesuar',
        description: 'En son çıkan akıllı telefonlar ve aksesuarlar',
      }),
    });
    createdCategory = cat;
    if (!cat.id || cat.name !== 'Elektronik & Aksesuar') {
      throw new Error('Category creation failed');
    }
    return { id: cat.id, name: cat.name };
  });

  // TEST 7: Create Product in Tenant Schema (POST /products)
  let createdProduct: any = null;
  await runTest('7. Tenant Product Creation with JSONB Attributes (POST /products)', async () => {
    const prod = await request('/products', {
      method: 'POST',
      headers: tenantHeaders,
      body: JSON.stringify({
        name: 'iPhone 16 Pro Max 256GB',
        slug: 'iphone-16-pro-max-256gb',
        description: 'Apple A18 Pro çip, Titanyum kasa, 48MP Fusion kamera',
        price: 84999.0,
        stock: 25,
        categoryId: createdCategory?.id,
        isQuoteOnly: false,
        imageUrls: ['https://images.unsplash.com/photo-1511707171634-5f897ff02aa9'],
        attributes: {
          brand: 'Apple',
          storage: '256GB',
          color: 'Çöl Titanyum',
          warranty: '2 Yıl Apple Türkiye Garantili',
        },
      }),
    });
    createdProduct = prod;
    if (!prod.id || prod.name !== 'iPhone 16 Pro Max 256GB') {
      throw new Error('Product creation failed');
    }
    return { id: prod.id, name: prod.name, price: prod.price, stock: prod.stock };
  });

  // TEST 8: List Products for Storefront Visitor (GET /products)
  await runTest('8. Public Storefront Catalog Listing (GET /products)', async () => {
    const products = await request('/products', {
      headers: { 'x-tenant-id': testSubdomain },
    });
    if (!Array.isArray(products) || products.length === 0) {
      throw new Error('Expected at least 1 product');
    }
    return { count: products.length, firstProduct: products[0].name };
  });

  // TEST 9: Customer Place Order (POST /orders - Cash on Delivery)
  let createdOrder: any = null;
  await runTest('9. Customer Place Order & Upsert Customer by Phone (POST /orders)', async () => {
    const order = await request('/orders', {
      method: 'POST',
      headers: { 'x-tenant-id': testSubdomain },
      body: JSON.stringify({
        customerName: 'Ahmet Karadeniz',
        customerPhone: '+905321112233',
        customerEmail: 'ahmet@example.com',
        shippingAddress: 'Bağdat Caddesi No:42/3 Kadıköy / İstanbul',
        deliveryType: 'STANDARD_SHIPPING',
        notes: 'Kapıda nakit ödeme yapılacak. Zili çalmayın bebek uyuyor.',
        items: [
          {
            productId: createdProduct.id,
            productName: createdProduct.name,
            quantity: 1,
            unitPrice: createdProduct.price,
          },
        ],
      }),
    });
    createdOrder = order;
    if (!order.id || Number(order.total_amount || order.totalAmount) !== 84999) {
      throw new Error('Order creation total amount mismatch');
    }
    return {
      orderId: order.id,
      total: order.total_amount || order.totalAmount,
      status: order.status,
    };
  });

  // TEST 10: Tenant Admin View Orders & Order Items (GET /orders/:id)
  await runTest('10. Order Details with Line Items (GET /orders/:id)', async () => {
    const orderDetails = await request(`/orders/${createdOrder.id}`, {
      headers: tenantHeaders,
    });
    if (!orderDetails.items || orderDetails.items.length === 0) {
      throw new Error('Order items missing from detail response');
    }
    return {
      customer: orderDetails.customer_name || orderDetails.customerName,
      itemCount: orderDetails.items.length,
      item: orderDetails.items[0].product_name || orderDetails.items[0].productName,
    };
  });

  // TEST 11: Submit Custom Quote Request (POST /quotes)
  let createdQuote: any = null;
  await runTest('11. Customer Quote Request (POST /quotes)', async () => {
    const quote = await request('/quotes', {
      method: 'POST',
      headers: { 'x-tenant-id': testSubdomain },
      body: JSON.stringify({
        customerName: 'Zeynep Kaya',
        customerEmail: 'zeynep@example.com',
        customerPhone: '+905445556677',
        requestedDimensions: '120x90 cm',
        customNotes: 'Özel mavi-altın tonlarında salon için yağlı boya siparişi.',
      }),
    });
    createdQuote = quote;
    if (!quote.id || !quote.custom_notes && !quote.customNotes) {
      throw new Error('Quote request creation failed');
    }
    return { id: quote.id, status: quote.status };
  });

  // TEST 12: Tenant Admin Reply to Quote Offer (PATCH /quotes/:id/reply)
  await runTest('12. Tenant Admin Reply with Price Offer (PATCH /quotes/:id/reply)', async () => {
    const replied = await request(`/quotes/${createdQuote.id}/reply`, {
      method: 'PATCH',
      headers: tenantHeaders,
      body: JSON.stringify({
        offeredPrice: 14500.0,
        adminReply: 'İstediğiniz ölçülerde 2 hafta içinde teslim edebiliriz.',
        status: 'ACTIVE',
      }),
    });
    const item = Array.isArray(replied) ? replied[0] : replied;
    const price = parseFloat(item.offered_price ?? item.offeredPrice ?? '0');
    if (price !== 14500) {
      throw new Error(`Quote reply offered price mismatch: expected 14500, got ${price}`);
    }
    return {
      quoteId: item.id,
      offeredPrice: price,
      status: item.status,
    };
  });

  // TEST 13: Storefront Settings (Branding & Theme Colors)
  await runTest('13. Update Storefront Theme & WhatsApp Hotline (PATCH /storefront-settings)', async () => {
    const updated = await request('/storefront-settings', {
      method: 'PATCH',
      headers: tenantHeaders,
      body: JSON.stringify({
        storeTitle: 'M-Mobile Resmi Teknoloji Vitrini',
        tagline: 'Orijinal Ürünler, Aynı Gün Kargo',
        primaryColor: '#0F172A',
        accentColor: '#2563EB',
        whatsappNumber: '+905321112233',
        instagramHandle: 'mmobilestore',
      }),
    });
    return {
      storeTitle: updated.store_title || updated.storeTitle,
      primaryColor: updated.primary_color || updated.primaryColor,
    };
  });

  // TEST 14: Tenant Store Analytics Dashboard (GET /dashboard/store)
  await runTest('14. Tenant Operational Store Dashboard (GET /dashboard/store)', async () => {
    const metrics = await request('/dashboard/store', {
      headers: tenantHeaders,
    });
    if (!metrics.revenue || !metrics.orders || !metrics.catalog) {
      throw new Error('Store dashboard metrics missing required blocks (revenue, orders, catalog)');
    }
    return {
      revenue: metrics.revenue.total,
      totalOrders: metrics.orders.total,
      totalProducts: metrics.catalog.totalProducts,
    };
  });

  // TEST 15: Public Lead Intake Application (POST /tenant-applications)
  let application: any = null;
  const leadSubdomain = `art-${Date.now().toString().slice(-5)}`;
  await runTest('15. Public Lead Intake Form (POST /tenant-applications)', async () => {
    const app = await request('/tenant-applications', {
      method: 'POST',
      body: JSON.stringify({
        businessName: 'Atölye Renk Sanat Evi',
        desiredSubdomain: leadSubdomain,
        businessType: 'ART_PORTFOLIO',
        ownerFullName: 'Ressam Selin Doğan',
        ownerEmail: `selin_${Date.now().toString().slice(-4)}@art.com`,
        ownerPhone: '+905559998877',
        notes: 'Yağlı boya ve sulu boya tablolarımı sergilemek istiyorum.',
      }),
    });
    application = app;
    if (!app.id || app.desiredSubdomain !== leadSubdomain) {
      throw new Error('Lead application submission failed');
    }
    return { id: app.id, subdomain: app.desiredSubdomain, status: app.status };
  });

  // TEST 16: Super-Admin 1-Click Approve Lead & Auto-Provision Schema
  await runTest('16. Super-Admin 1-Click Approve & Auto-Provision Lead (POST /approve)', async () => {
    const approved = await request(`/tenant-applications/${application.id}/approve`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${superAdminToken}` },
      body: JSON.stringify({
        monthlyFee: 500,
        adminNotes: 'Telefonla görüşülüp onaylandı.',
      }),
    });
    if (!approved.tenant || !approved.generatedCredentials) {
      throw new Error('Approve response missing provisioned tenant or credentials');
    }
    return {
      tenantSubdomain: approved.tenant.subdomain,
      schemaName: approved.tenant.schemaName,
      adminEmail: approved.generatedCredentials.email,
      temporaryPassword: approved.generatedCredentials.temporaryPassword,
    };
  });

  // SUMMARY
  console.log('\n======================================================');
  console.log('📊 TEST SUMMARY RESULTS');
  console.log('======================================================');
  const passed = results.filter((r) => r.passed).length;
  const failed = results.filter((r) => !r.passed).length;
  console.log(`Total Tests Run : ${results.length}`);
  console.log(`✅ Passed       : \x1b[32m${passed}\x1b[0m`);
  console.log(`❌ Failed       : ${failed > 0 ? `\x1b[31m${failed}\x1b[0m` : '0'}`);

  if (failed > 0) {
    console.log('\nFailed Tests:');
    results.filter((r) => !r.passed).forEach((r) => {
      console.log(` - ${r.name}: ${r.error}`);
    });
    process.exit(1);
  } else {
    console.log('\n🎉 ALL 16 COMPREHENSIVE END-TO-END TESTS PASSED SUCCESSFULLY!');
    process.exit(0);
  }
}

main().catch((err) => {
  console.error('Fatal Test Runner Error:', err);
  process.exit(1);
});
