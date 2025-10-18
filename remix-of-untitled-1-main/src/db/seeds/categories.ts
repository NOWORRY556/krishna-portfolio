import { db } from '@/db';
import { categories } from '@/db/schema';

async function main() {
    const now = new Date();
    
    const sampleCategories = [
        {
            name: 'Electronics',
            description: 'Smartphones, laptops, tablets, and electronic accessories',
            createdAt: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            name: 'Clothing',
            description: 'Fashion apparel for men, women, and children',
            createdAt: new Date(now.getTime() - 28 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            name: 'Books',
            description: 'Fiction, non-fiction, educational books, and e-books',
            createdAt: new Date(now.getTime() - 26 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            name: 'Home & Garden',
            description: 'Furniture, home decor, gardening tools, and appliances',
            createdAt: new Date(now.getTime() - 24 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            name: 'Sports',
            description: 'Sports equipment, fitness gear, and outdoor activities',
            createdAt: new Date(now.getTime() - 22 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            name: 'Toys',
            description: 'Educational toys, games, and entertainment for kids',
            createdAt: new Date(now.getTime() - 20 * 24 * 60 * 60 * 1000).toISOString(),
        },
    ];

    await db.insert(categories).values(sampleCategories);
    
    console.log('✅ Categories seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});