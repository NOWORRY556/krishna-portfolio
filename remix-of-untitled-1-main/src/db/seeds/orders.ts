import { db } from '@/db';
import { orders } from '@/db/schema';

async function main() {
    const now = new Date();
    
    const calculateDate = (daysAgo: number): string => {
        const date = new Date(now);
        date.setDate(date.getDate() - daysAgo);
        return date.toISOString();
    };

    const sampleOrders = [
        {
            userId: 'user-1',
            total: 999.99,
            status: 'delivered',
            shippingAddress: '123 Main St, New York, NY 10001',
            createdAt: calculateDate(25),
            updatedAt: calculateDate(25),
        },
        {
            userId: 'user-1',
            total: 129.98,
            status: 'delivered',
            shippingAddress: '123 Main St, New York, NY 10001',
            createdAt: calculateDate(18),
            updatedAt: calculateDate(18),
        },
        {
            userId: 'user-2',
            total: 399.99,
            status: 'delivered',
            shippingAddress: '456 Oak Ave, Los Angeles, CA 90001',
            createdAt: calculateDate(22),
            updatedAt: calculateDate(22),
        },
        {
            userId: 'user-2',
            total: 289.97,
            status: 'shipped',
            shippingAddress: '456 Oak Ave, Los Angeles, CA 90001',
            createdAt: calculateDate(3),
            updatedAt: calculateDate(2),
        },
        {
            userId: 'user-3',
            total: 1199.00,
            status: 'delivered',
            shippingAddress: '789 Pine Rd, Chicago, IL 60601',
            createdAt: calculateDate(20),
            updatedAt: calculateDate(20),
        },
        {
            userId: 'user-3',
            total: 149.99,
            status: 'processing',
            shippingAddress: '789 Pine Rd, Chicago, IL 60601',
            createdAt: calculateDate(5),
            updatedAt: calculateDate(4),
        },
        {
            userId: 'user-4',
            total: 299.99,
            status: 'delivered',
            shippingAddress: '321 Elm St, Houston, TX 77001',
            createdAt: calculateDate(15),
            updatedAt: calculateDate(15),
        },
        {
            userId: 'user-4',
            total: 104.97,
            status: 'pending',
            shippingAddress: '321 Elm St, Houston, TX 77001',
            createdAt: calculateDate(2),
            updatedAt: calculateDate(2),
        },
        {
            userId: 'user-5',
            total: 79.99,
            status: 'delivered',
            shippingAddress: '654 Maple Dr, Phoenix, AZ 85001',
            createdAt: calculateDate(12),
            updatedAt: calculateDate(12),
        },
        {
            userId: 'user-5',
            total: 599.99,
            status: 'shipped',
            shippingAddress: '654 Maple Dr, Phoenix, AZ 85001',
            createdAt: calculateDate(6),
            updatedAt: calculateDate(5),
        },
        {
            userId: 'admin-user-1',
            total: 1999.98,
            status: 'delivered',
            shippingAddress: '111 Admin Blvd, Seattle, WA 98101',
            createdAt: calculateDate(30),
            updatedAt: calculateDate(30),
        },
        {
            userId: 'user-1',
            total: 49.99,
            status: 'cancelled',
            shippingAddress: '123 Main St, New York, NY 10001',
            createdAt: calculateDate(10),
            updatedAt: calculateDate(9),
        },
        {
            userId: 'user-2',
            total: 89.99,
            status: 'delivered',
            shippingAddress: '456 Oak Ave, Los Angeles, CA 90001',
            createdAt: calculateDate(8),
            updatedAt: calculateDate(8),
        },
        {
            userId: 'user-3',
            total: 799.99,
            status: 'processing',
            shippingAddress: '789 Pine Rd, Chicago, IL 60601',
            createdAt: calculateDate(4),
            updatedAt: calculateDate(3),
        },
        {
            userId: 'user-4',
            total: 199.98,
            status: 'pending',
            shippingAddress: '321 Elm St, Houston, TX 77001',
            createdAt: calculateDate(1),
            updatedAt: calculateDate(1),
        },
    ];

    await db.insert(orders).values(sampleOrders);
    
    console.log('✅ Orders seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});