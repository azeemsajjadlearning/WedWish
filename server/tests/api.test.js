const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const { seedPlans } = require('../src/scripts/seed');
const { User, WeddingTenant, GiftItem, Plan, Subscription } = require('../src/models');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
  await seedPlans();
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('WedWish Multi-Tenant SaaS Platform API Test Suite', () => {
  let user1Token, user1Id, tenant1Id, tenant1Slug, gift1Id;
  let user2Token, user2Id, tenant2Id, tenant2Slug, gift2Id;

  // 1. Health Check
  test('GET /api/v1/health should return 200 and healthy status', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('healthy');
  });

  // 2. Authentication & User 1 Registration
  test('POST /api/v1/auth/register creates User 1', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Rahul & Priya',
        email: 'priya@example.com',
        phone: '+919876543210',
        password: 'Password@123',
        confirmPassword: 'Password@123',
        acceptTerms: true,
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('priya@example.com');
    expect(res.body.data.accessToken).toBeDefined();

    user1Token = res.body.data.accessToken;
    user1Id = res.body.data.user._id;
  });

  // 3. User 1 Login
  test('POST /api/v1/auth/login logs in User 1', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'priya@example.com',
        password: 'Password@123',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.accessToken).toBeDefined();
  });

  // 4. User 1 Onboarding & Wedding Tenant Creation
  test('POST /api/v1/weddings/onboarding creates Tenant 1 with default Free plan', async () => {
    const res = await request(app)
      .post('/api/v1/weddings/onboarding')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({
        brideName: 'Priya',
        groomName: 'Rahul',
        weddingDate: '2027-02-14',
        venueName: 'The Taj Palace',
        venueAddress: 'Sardar Patel Marg, New Delhi',
        googleMapsUrl: 'https://maps.google.com/?q=Taj+Palace',
        welcomeMessage: 'Welcome to our celebration!',
        theme: 'royal-burgundy',
        customSlug: 'priya-weds-rahul',
        isPublished: true,
        firstGift: {
          title: 'Espresso Machine',
          category: 'Home Appliances',
          estimatedPrice: 15000,
        },
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.tenant.slug).toBe('priya-weds-rahul');
    expect(res.body.data.tenant.isPublished).toBe(true);

    tenant1Id = res.body.data.tenant._id;
    tenant1Slug = res.body.data.tenant.slug;
  });

  // 5. User 1 adds a Gift
  test('POST /api/v1/gifts adds a gift for Tenant 1', async () => {
    const res = await request(app)
      .post('/api/v1/gifts')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({
        title: 'Dutch Oven Set',
        category: 'Kitchen & Dining',
        estimatedPrice: 12000,
        notes: 'Cherry red preferred',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.gift.title).toBe('Dutch Oven Set');

    gift1Id = res.body.data.gift._id;
  });

  // 6. User 2 Registers and Onboards (Second Tenant)
  test('POST /api/v1/auth/register and onboarding for User 2 (Tenant 2)', async () => {
    const regRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Amit & Neha',
        email: 'neha@example.com',
        phone: '+919876543211',
        password: 'Password@123',
        confirmPassword: 'Password@123',
        acceptTerms: true,
      });

    expect(regRes.status).toBe(201);
    user2Token = regRes.body.data.accessToken;
    user2Id = regRes.body.data.user._id;

    const onbRes = await request(app)
      .post('/api/v1/weddings/onboarding')
      .set('Authorization', `Bearer ${user2Token}`)
      .send({
        brideName: 'Neha',
        groomName: 'Amit',
        weddingDate: '2027-03-20',
        venueName: 'The Oberoi',
        customSlug: 'amit-weds-neha',
        isPublished: true,
        firstGift: {
          title: 'Air Fryer XXL',
          category: 'Home Appliances',
          estimatedPrice: 9000,
        },
      });

    expect(onbRes.status).toBe(201);
    tenant2Id = onbRes.body.data.tenant._id;
    tenant2Slug = onbRes.body.data.tenant.slug;

    // User 2 adds a gift
    const giftRes = await request(app)
      .post('/api/v1/gifts')
      .set('Authorization', `Bearer ${user2Token}`)
      .send({
        title: 'Dinnerware 24-Piece Set',
        category: 'Kitchen & Dining',
        estimatedPrice: 8000,
      });

    expect(giftRes.status).toBe(201);
    gift2Id = giftRes.body.data.gift._id;
  });

  // 7. STRICT TENANT ISOLATION TESTS
  test('Tenant Isolation: User 1 cannot view or modify User 2 gifts', async () => {
    // User 1 requests their own gifts: should NOT include Gift 2
    const listRes = await request(app)
      .get('/api/v1/gifts')
      .set('Authorization', `Bearer ${user1Token}`);

    expect(listRes.status).toBe(200);
    const giftIds = listRes.body.data.gifts.map((g) => g._id.toString());
    expect(giftIds).toContain(gift1Id.toString());
    expect(giftIds).not.toContain(gift2Id.toString());

    // User 1 tries to update User 2's gift (should return 404 because scoped to req.tenant._id)
    const updateRes = await request(app)
      .put(`/api/v1/gifts/${gift2Id}`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ title: 'Hacked Title' });

    expect(updateRes.status).toBe(404);

    // User 1 tries to delete User 2's gift
    const deleteRes = await request(app)
      .delete(`/api/v1/gifts/${gift2Id}`)
      .set('Authorization', `Bearer ${user1Token}`);

    expect(deleteRes.status).toBe(404);
  });

  // 8. PUBLIC WEDDING REGISTRY & GUEST PRIVACY
  test('Public Registry: GET /api/v1/weddings/:slug returns public wedding data', async () => {
    const res = await request(app).get(`/api/v1/weddings/${tenant1Slug}`);
    expect(res.status).toBe(200);
    expect(res.body.data.wedding.brideName).toBe('Priya');
    expect(res.body.data.wedding.groomName).toBe('Rahul');
  });

  test('Public Registry: GET /api/v1/weddings/:slug/gifts lists available gifts', async () => {
    const res = await request(app).get(`/api/v1/weddings/${tenant1Slug}/gifts`);
    expect(res.status).toBe(200);
    expect(res.body.data.gifts.length).toBeGreaterThanOrEqual(1);
  });

  // 9. ATOMIC GIFT CLAIMING CONCURRENCY & DEDUPLICATION
  test('Atomic Claim: Guest successfully claims Gift 1', async () => {
    const res = await request(app)
      .post(`/api/v1/weddings/${tenant1Slug}/gifts/${gift1Id}/claim`)
      .send({
        guestName: 'Vikram Mehta',
        guestPhone: '+919988776655',
        blessingMessage: 'Wishing you both endless happiness!',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.gift.isClaimed).toBe(true);
    expect(res.body.data.gift.claimedBy.guestName).toBe('Vikram Mehta');
  });

  test('Concurrency & Duplicate Claim Prevention: Second claim on claimed Gift 1 fails with 409 Conflict', async () => {
    const res = await request(app)
      .post(`/api/v1/weddings/${tenant1Slug}/gifts/${gift1Id}/claim`)
      .send({
        guestName: 'Another Guest',
        guestPhone: '+919911223344',
        blessingMessage: 'Congratulations!',
      });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toContain('already been claimed');
  });

  // 10. STRICT GUEST PRIVACY VERIFICATION
  test('Strict Guest Privacy: Public gift listing NEVER leaks guest phone number', async () => {
    const res = await request(app).get(`/api/v1/weddings/${tenant1Slug}/gifts`);
    expect(res.status).toBe(200);

    const claimedGift = res.body.data.gifts.find((g) => g._id.toString() === gift1Id.toString());
    expect(claimedGift).toBeDefined();
    expect(claimedGift.isClaimed).toBe(true);
    expect(claimedGift.claimedBy.guestName).toBe('Vikram Mehta');

    // CRITICAL SECURITY ASSERTION: phone number MUST NOT be present in public response
    expect(claimedGift.claimedBy.guestPhone).toBeUndefined();
  });

  test('Authorized Access: Tenant 1 can view guest phone number in private dashboard', async () => {
    const res = await request(app)
      .get('/api/v1/claims')
      .set('Authorization', `Bearer ${user1Token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.claims.length).toBeGreaterThanOrEqual(1);

    const claim = res.body.data.claims.find((c) => c.giftId.toString() === gift1Id.toString());
    expect(claim).toBeDefined();
    expect(claim.guestPhone).toBe('+919988776655');
  });

  // 11. SUBSCRIPTION ENTITLEMENTS & PLAN LIMITS
  test('Entitlements: Free plan user is blocked from CSV claims export', async () => {
    const res = await request(app)
      .get('/api/v1/claims/export')
      .set('Authorization', `Bearer ${user1Token}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.requiresUpgrade).toBe(true);
  });

  // 12. PLAN UPGRADE & BILLING FLOW
  test('Billing: Tenant 1 initiates checkout to Premium and verifies payment', async () => {
    // Checkout
    const checkoutRes = await request(app)
      .post('/api/v1/billing/checkout')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ planSlug: 'premium' });

    expect(checkoutRes.status).toBe(200);
    expect(checkoutRes.body.data.orderId).toBeDefined();

    const { orderId } = checkoutRes.body.data;

    // Verify payment
    const verifyRes = await request(app)
      .post('/api/v1/billing/verify')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({
        razorpay_order_id: orderId,
        razorpay_payment_id: 'pay_test_premium_123',
        razorpay_signature: 'sig_test_premium_123',
        planSlug: 'premium',
      });

    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.data.subscription.status).toBe('active');
  });

  test('Entitlements Unlocked: Upgraded Premium user CAN now export CSV', async () => {
    const res = await request(app)
      .get('/api/v1/claims/export')
      .set('Authorization', `Bearer ${user1Token}`);

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/csv');
    expect(res.text).toContain('Vikram Mehta');
    expect(res.text).toContain('Dutch Oven Set');
  });
});
