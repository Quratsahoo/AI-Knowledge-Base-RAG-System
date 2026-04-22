import 'dotenv/config';
import fetch from 'node-fetch';

const API_BASE = 'http://localhost:3000/api';
const TENANT_ID = 'demo-tenant';

async function testServer() {
  console.log('🧪 Testing NestJS RAG Server...\n');

  try {
    console.log('1️⃣  Testing missing tenant header (should fail)...');
    const noTenant = await fetch(`${API_BASE}/chat/query`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: 'test' })
    });
    console.log(`   Status: ${noTenant.status}`);
    const noTenantText = await noTenant.text();
    console.log(`   Response: ${noTenantText.slice(0, 100)}\n`);
  } catch (e) {
    console.log(`   Error: ${(e as any).message}\n`);
  }

  try {
    console.log('2️⃣  Testing with tenant header (will fail without OPENAI_API_KEY)...');
    const withTenant = await fetch(`${API_BASE}/chat/query`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-tenant-id': TENANT_ID
      },
      body: JSON.stringify({ question: 'What is AI?' })
    });
    console.log(`   Status: ${withTenant.status}`);
    const withTenantText = await withTenant.text();
    console.log(`   Response: ${withTenantText.slice(0, 200)}\n`);
  } catch (e) {
    console.log(`   Error: ${(e as any).message}\n`);
  }

  console.log('✅ Test complete!\n');
}

testServer().catch(console.error);
