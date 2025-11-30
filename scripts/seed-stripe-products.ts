import { getUncachableStripeClient } from '../server/stripeClient';

async function createTimedicoProducts() {
  const stripe = await getUncachableStripeClient();

  console.log('Creating Timedico subscription product...');

  const existingProducts = await stripe.products.search({ 
    query: "name:'Timedico Abbonamento Mensile'" 
  });

  if (existingProducts.data.length > 0) {
    console.log('Product already exists:', existingProducts.data[0].id);
    const prices = await stripe.prices.list({ product: existingProducts.data[0].id });
    console.log('Existing price:', prices.data[0]?.id);
    return;
  }

  const product = await stripe.products.create({
    name: 'Timedico Abbonamento Mensile',
    description: 'Accesso illimitato all\'Assistente Sanitario AI Timedico - €5/mese',
    metadata: {
      type: 'subscription',
      features: 'unlimited_sessions,ai_assistant,privacy_guaranteed',
    },
  });

  console.log('Product created:', product.id);

  const price = await stripe.prices.create({
    product: product.id,
    unit_amount: 500,
    currency: 'eur',
    recurring: { interval: 'month' },
    metadata: {
      display_name: '€5/mese - Uso Illimitato',
    },
  });

  console.log('Price created:', price.id);
  console.log('\nSetup complete!');
  console.log('Product ID:', product.id);
  console.log('Price ID:', price.id);
}

createTimedicoProducts().catch(console.error);
