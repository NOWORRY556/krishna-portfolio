import { db } from '@/db';
import { orderItems } from '@/db/schema';

async function main() {
    const sampleOrderItems = [
        {
            orderId: 1,
            productId: 1,
            quantity: 1,
            price: 999.99,
            createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            orderId: 2,
            productId: 8,
            quantity: 1,
            price: 129.99,
            createdAt: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            orderId: 3,
            productId: 3,
            quantity: 1,
            price: 399.99,
            createdAt: new Date(Date.now() - 22 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            orderId: 4,
            productId: 7,
            quantity: 2,
            price: 49.99,
            createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            orderId: 4,
            productId: 23,
            quantity: 1,
            price: 49.99,
            createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            orderId: 4,
            productId: 11,
            quantity: 3,
            price: 12.99,
            createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            orderId: 4,
            productId: 20,
            quantity: 3,
            price: 29.99,
            createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            orderId: 5,
            productId: 2,
            quantity: 1,
            price: 1199.00,
            createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            orderId: 6,
            productId: 21,
            quantity: 1,
            price: 149.99,
            createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            orderId: 7,
            productId: 16,
            quantity: 1,
            price: 299.99,
            createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            orderId: 8,
            productId: 24,
            quantity: 3,
            price: 34.99,
            createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            orderId: 9,
            productId: 15,
            quantity: 1,
            price: 79.99,
            createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            orderId: 10,
            productId: 18,
            quantity: 1,
            price: 599.99,
            createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            orderId: 11,
            productId: 1,
            quantity: 2,
            price: 999.99,
            createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            orderId: 12,
            productId: 7,
            quantity: 1,
            price: 49.99,
            createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            orderId: 13,
            productId: 22,
            quantity: 1,
            price: 89.99,
            createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            orderId: 14,
            productId: 5,
            quantity: 1,
            price: 799.99,
            createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            orderId: 15,
            productId: 10,
            quantity: 1,
            price: 199.99,
            createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        },
    ];

    await db.insert(orderItems).values(sampleOrderItems);
    
    console.log('✅ Order items seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});