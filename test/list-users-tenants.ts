export {};

const email = process.env.E2E_SUPERADMIN_EMAIL;
const password = process.env.E2E_SUPERADMIN_PASSWORD;

if (!email || !password) {
  throw new Error('Missing required environment variables: E2E_SUPERADMIN_EMAIL and/or E2E_SUPERADMIN_PASSWORD');
}

async function main() {
  try {
    const res = await fetch('https://waas-api-demo-e67aa57945a7.herokuapp.com/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        password,
      }),
    });
    const loginJson: any = await res.json();
    const token = loginJson.data?.accessToken;
    if (!token) {
      console.error('Login failed:', loginJson);
      return;
    }

    const usersRes = await fetch('https://waas-api-demo-e67aa57945a7.herokuapp.com/api/v1/users', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const usersJson: any = await usersRes.json();

    const tenantsRes = await fetch('https://waas-api-demo-e67aa57945a7.herokuapp.com/api/v1/tenants', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const tenantsJson: any = await tenantsRes.json();

    console.log('--- TENANTS ---');
    console.log(tenantsJson.data?.map((t: any) => ({
      id: t.id,
      name: t.businessName,
      subdomain: t.subdomain,
      customDomain: t.customDomain || t.custom_domain
    })));

    console.log('--- USERS ---');
    console.log(usersJson.data?.map((u: any) => ({
      id: u.id,
      email: u.email,
      fullName: u.fullName,
      role: u.role,
      tenantSubdomain: u.tenant?.subdomain
    })));
  } catch (err: any) {
    console.error('Error:', err.message);
  }
}

main();
