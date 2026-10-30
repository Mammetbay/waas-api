/**
 * Integration Test: Super-Admin User & Tenant-Admin Management
 * Verifies:
 * 1. Super-Admin lists all users (GET /users)
 * 2. Super-Admin creates a new Tenant Admin (POST /users)
 * 3. Super-Admin reassigns Tenant Admin to a different tenant & updates status (PATCH /users/:id)
 * 4. Super-Admin deactivates / deletes user (DELETE /users/:id)
 */

export {};

const API_BASE = 'https://waas-api-demo-e67aa57945a7.herokuapp.com/api/v1';
const superAdminEmail = process.env.E2E_SUPERADMIN_EMAIL;
const superAdminPassword = process.env.E2E_SUPERADMIN_PASSWORD;
const demoPassword = process.env.E2E_DEMO_PASSWORD;

if (!superAdminEmail || !superAdminPassword || !demoPassword) {
  throw new Error(
    'Missing required environment variables: E2E_SUPERADMIN_EMAIL, E2E_SUPERADMIN_PASSWORD, and/or E2E_DEMO_PASSWORD',
  );
}

async function request(path: string, options: any = {}) {
  const url = `${API_BASE}${path}`;
  const headers: Record<string, string> = {
    ...(options.headers || {}),
  };
  if (options.body) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(url, { ...options, headers });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(`[${res.status}] ${json.message || JSON.stringify(json)}`);
  }
  return json.data;
}

async function run() {
  console.log('🚀 Running User & Tenant Admin Management Tests against Heroku...\n');

  // 1. Login as Super-Admin
  console.log('1. Logging in as Super-Admin...');
  const loginRes = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: superAdminEmail,
      password: superAdminPassword,
    }),
  });
  const token = loginRes.accessToken;
  const authHeaders = { Authorization: `Bearer ${token}` };
  console.log('✅ Super-Admin logged in successfully.\n');

  // 2. List Users
  console.log('2. Fetching users list (GET /users)...');
  const users = await request('/users', { headers: authHeaders });
  console.log(`✅ Fetched ${users.length} users.\n`);

  // 3. Create New Tenant-Admin
  const testEmail = `tenant_manager_${Date.now()}@test.com`;
  console.log(`3. Creating new Tenant-Admin (${testEmail})...`);
  const createdUser = await request('/users', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      fullName: 'Mustafa Demir (Test Mağaza Müdürü)',
      email: testEmail,
      password: demoPassword,
      role: 'TENANT_ADMIN',
      tenantSubdomain: 'shop-438548',
    }),
  });
  console.log('✅ Tenant-Admin created:', {
    id: createdUser.id,
    fullName: createdUser.fullName || createdUser.full_name,
    role: createdUser.role,
    tenantSubdomain: createdUser.tenantSubdomain || createdUser.tenant_subdomain,
  });

  // 3b. Verify Super-Admin creation via API is rejected with 403
  console.log('\n3b. Verifying Super-Admin creation via API is prohibited...');
  try {
    await request('/users', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        fullName: 'Hacker SuperAdmin',
        email: `hacker_${Date.now()}@test.com`,
        password: `${demoPassword}_fake`,
        role: 'SUPER_ADMIN',
      }),
    });
    throw new Error('Security flaw: API allowed creating SUPER_ADMIN!');
  } catch (err: any) {
    if (err.message.includes('403') || err.message.includes('Süper Admin hesabı arayüz/API üzerinden oluşturulamaz')) {
      console.log('✅ Correctly blocked with 403 Forbidden:', err.message);
    } else {
      throw err;
    }
  }

  // 4. Update / Reassign Tenant-Admin
  console.log('\n4. Reassigning Tenant-Admin and updating profile (PATCH /users/:id)...');
  const updatedUser = await request(`/users/${createdUser.id}`, {
    method: 'PATCH',
    headers: authHeaders,
    body: JSON.stringify({
      fullName: 'Mustafa Demir (Kıdemli Mağaza Müdürü)',
      tenantSubdomain: 'shop-398996',
      status: 'ACTIVE',
    }),
  });
  console.log('✅ User updated:', {
    id: updatedUser.id,
    fullName: updatedUser.fullName || updatedUser.full_name,
    tenantSubdomain: updatedUser.tenantSubdomain || updatedUser.tenant_subdomain,
  });

  // 5. Delete / Deactivate User
  console.log('\n5. Deleting / deactivating user (DELETE /users/:id)...');
  const delRes = await request(`/users/${createdUser.id}`, {
    method: 'DELETE',
    headers: authHeaders,
  });
  console.log('✅ User deleted/soft-removed:', delRes);

  console.log('\n🎉 ALL USER & TENANT-ADMIN MANAGEMENT TESTS PASSED 100%!');
}

run().catch((err) => {
  console.error('\n❌ Test failed:', err.message);
  process.exit(1);
});
