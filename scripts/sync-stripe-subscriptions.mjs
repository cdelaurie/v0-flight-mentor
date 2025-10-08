import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

// Validate environment variables
const requiredEnvVars = {
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY,
  SUPABASE_URL: process.env.SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  NEXT_PUBLIC_Basic_M: process.env.NEXT_PUBLIC_Basic_M,
  NEXT_PUBLIC_Basic_Y: process.env.NEXT_PUBLIC_Basic_Y,
  NEXT_PUBLIC_Pro_M: process.env.NEXT_PUBLIC_Pro_M,
  NEXT_PUBLIC_Pro_Y: process.env.NEXT_PUBLIC_Pro_Y,
  NEXT_PUBLIC_Elite_M: process.env.NEXT_PUBLIC_Elite_M,
  NEXT_PUBLIC_Elite_Y: process.env.NEXT_PUBLIC_Elite_Y,
};

console.log('Validating environment variables...');
const missingVars = Object.entries(requiredEnvVars)
  .filter(([_, value]) => !value)
  .map(([key]) => key);

if (missingVars.length > 0) {
  console.error('Missing required environment variables:', missingVars.join(', '));
  process.exit(1);
}

// Initialize Stripe and Supabase
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Map price IDs to subscription tiers
const priceToTierMap = {
  [process.env.NEXT_PUBLIC_Basic_M]: 'basic',
  [process.env.NEXT_PUBLIC_Basic_Y]: 'basic',
  [process.env.NEXT_PUBLIC_Pro_M]: 'pro',
  [process.env.NEXT_PUBLIC_Pro_Y]: 'pro',
  [process.env.NEXT_PUBLIC_Elite_M]: 'elite',
  [process.env.NEXT_PUBLIC_Elite_Y]: 'elite',
};

console.log('Price ID to Tier mapping:');
Object.entries(priceToTierMap).forEach(([priceId, tier]) => {
  console.log(`  ${priceId} -> ${tier}`);
});

async function syncSubscriptions() {
  console.log('\nFetching active subscriptions from Stripe...');
  
  try {
    // Fetch all active subscriptions from Stripe
    const subscriptions = await stripe.subscriptions.list({
      status: 'active',
      expand: ['data.customer'],
      limit: 100,
    });

    console.log(`Found ${subscriptions.data.length} active subscriptions\n`);

    const results = {
      updated: 0,
      errors: 0,
      skipped: 0,
    };

    // Process each subscription
    for (const subscription of subscriptions.data) {
      const customer = subscription.customer;
      const customerEmail = typeof customer === 'string' ? null : customer.email;
      const priceId = subscription.items.data[0]?.price.id;

      if (!customerEmail) {
        console.log(`⚠️  Skipping subscription ${subscription.id}: No customer email`);
        results.skipped++;
        continue;
      }

      if (!priceId) {
        console.log(`⚠️  Skipping subscription ${subscription.id}: No price ID`);
        results.skipped++;
        continue;
      }

      const tier = priceToTierMap[priceId];

      if (!tier) {
        console.log(`⚠️  Skipping subscription ${subscription.id}: Unknown price ID ${priceId}`);
        results.skipped++;
        continue;
      }

      console.log(`Processing: ${customerEmail} -> ${tier}`);

      // Find user by email in Supabase
      const { data: profiles, error: fetchError } = await supabase
        .from('profiles')
        .select('id, email, subscription_tier')
        .eq('email', customerEmail)
        .limit(1);

      if (fetchError) {
        console.error(`  ❌ Error fetching user: ${fetchError.message}`);
        results.errors++;
        continue;
      }

      if (!profiles || profiles.length === 0) {
        console.log(`  ⚠️  User not found in database`);
        results.skipped++;
        continue;
      }

      const profile = profiles[0];

      if (profile.subscription_tier === tier) {
        console.log(`  ✓ Already up to date (${tier})`);
        results.skipped++;
        continue;
      }

      // Update subscription tier
      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          subscription_tier: tier,
          stripe_customer_id: typeof customer === 'string' ? customer : customer.id,
          stripe_subscription_id: subscription.id,
        })
        .eq('id', profile.id);

      if (updateError) {
        console.error(`  ❌ Error updating user: ${updateError.message}`);
        results.errors++;
        continue;
      }

      console.log(`  ✅ Updated from ${profile.subscription_tier} to ${tier}`);
      results.updated++;
    }

    // Print summary
    console.log('\n' + '='.repeat(50));
    console.log('SYNC SUMMARY');
    console.log('='.repeat(50));
    console.log(`Total subscriptions: ${subscriptions.data.length}`);
    console.log(`✅ Updated: ${results.updated}`);
    console.log(`⚠️  Skipped: ${results.skipped}`);
    console.log(`❌ Errors: ${results.errors}`);
    console.log('='.repeat(50));

  } catch (error) {
    console.error('Fatal error:', error.message);
    process.exit(1);
  }
}

// Run the sync
syncSubscriptions();
