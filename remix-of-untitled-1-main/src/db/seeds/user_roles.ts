import { db } from '@/db';
import { userRoles } from '@/db/schema';

async function main() {
    const sampleUserRoles = [
        {
            userId: 'admin-user-1',
            role: 'admin',
            createdAt: '2024-12-15T10:00:00.000Z',
        },
        {
            userId: 'user-1',
            role: 'user',
            createdAt: '2024-12-18T14:30:00.000Z',
        },
        {
            userId: 'user-2',
            role: 'user',
            createdAt: '2024-12-20T09:15:00.000Z',
        },
        {
            userId: 'user-3',
            role: 'user',
            createdAt: '2024-12-22T16:45:00.000Z',
        },
        {
            userId: 'user-4',
            role: 'user',
            createdAt: '2024-12-28T11:20:00.000Z',
        },
        {
            userId: 'user-5',
            role: 'user',
            createdAt: '2025-01-05T13:00:00.000Z',
        },
    ];

    await db.insert(userRoles).values(sampleUserRoles);
    
    console.log('✅ User roles seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});