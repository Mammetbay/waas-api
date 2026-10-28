async function main() {
  try {
    // 1. Login as SuperAdmin
    const res = await fetch('https://waas-api-demo-e67aa57945a7.herokuapp.com/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin_5582@platform.com',
        password: 'TestPassword123!'
      })
    });
    const loginJson: any = await res.json();
    const token = loginJson.data?.accessToken;
    const authHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    };

    // 2. Fetch tenants to get testmobile ID
    const tenantsRes = await fetch('https://waas-api-demo-e67aa57945a7.herokuapp.com/api/v1/tenants', {
      headers: authHeaders
    });
    const tenantsJson: any = await tenantsRes.json();
    const testTenant = tenantsJson.data?.find((t: any) => t.subdomain === 'testmobile') || tenantsJson.data?.[0];

    console.log(`Using Tenant: ${testTenant.businessName} (subdomain: ${testTenant.subdomain}, id: ${testTenant.id})`);

    // 3. Create or Update Tenant Admin (magaza_admin@demo.com)
    try {
      const createAdminRes = await fetch('https://waas-api-demo-e67aa57945a7.herokuapp.com/api/v1/users', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          fullName: 'Ahmet Yılmaz (Mağaza Müdürü)',
          email: 'magaza_admin@demo.com',
          password: 'Password123!',
          role: 'TENANT_ADMIN',
          tenantSubdomain: testTenant.subdomain
        })
      });
      const createAdminJson = await createAdminRes.json();
      console.log('Created Tenant Admin:', createAdminJson.message || createAdminJson);
    } catch (e: any) {
      console.log('Tenant admin creation note:', e.message);
    }

    // 4. Create or Update Staff (personel@demo.com)
    try {
      const createStaffRes = await fetch('https://waas-api-demo-e67aa57945a7.herokuapp.com/api/v1/users', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          fullName: 'Canan Kaya (Satış Personeli)',
          email: 'personel@demo.com',
          password: 'Password123!',
          role: 'STAFF',
          tenantSubdomain: testTenant.subdomain
        })
      });
      const createStaffJson = await createStaffRes.json();
      console.log('Created Staff:', createStaffJson.message || createStaffJson);
    } catch (e: any) {
      console.log('Staff creation note:', e.message);
    }

    // 5. Test logging in with both new accounts
    const testLogin = async (email: string, pass: string, expectedRole: string) => {
      const lRes = await fetch('https://waas-api-demo-e67aa57945a7.herokuapp.com/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass })
      });
      const lJson: any = await lRes.json();
      if (lJson.success) {
        console.log(`✅ [${expectedRole}] Login SUCCESS for ${email} -> User: ${lJson.data?.user?.fullName}, Role: ${lJson.data?.user?.role}, Tenant: ${lJson.data?.user?.tenantId}`);
      } else {
        console.error(`❌ [${expectedRole}] Login FAILED:`, lJson);
      }
    };

    await testLogin('admin_5582@platform.com', 'TestPassword123!', 'SUPER_ADMIN');
    await testLogin('magaza_admin@demo.com', 'Password123!', 'TENANT_ADMIN');
    await testLogin('personel@demo.com', 'Password123!', 'STAFF');

  } catch (err: any) {
    console.error('Error in setup:', err.message);
  }
}

main();
