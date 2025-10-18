import { db } from '@/db';
import { analytics } from '@/db/schema';

async function main() {
    const today = new Date();
    const sampleAnalytics = [];

    for (let i = 29; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dateString = date.toISOString().split('T')[0];
        const createdAt = date.toISOString();

        const dayProgress = (29 - i) / 29;
        
        const pageViewsBase = 500 + Math.floor(dayProgress * 1000);
        const pageViewsVariation = Math.floor(Math.random() * 500);
        const pageViews = pageViewsBase + pageViewsVariation;

        const newUsersBase = 10 + Math.floor(dayProgress * 25);
        const newUsersVariation = Math.floor(Math.random() * 15);
        const newUsers = newUsersBase + newUsersVariation;

        const activeUsersBase = 100 + Math.floor(dayProgress * 250);
        const activeUsersVariation = Math.floor(Math.random() * 150);
        const activeUsers = activeUsersBase + activeUsersVariation;

        sampleAnalytics.push(
            {
                metricName: 'page_views',
                metricValue: pageViews,
                date: dateString,
                createdAt: createdAt,
            },
            {
                metricName: 'new_users',
                metricValue: newUsers,
                date: dateString,
                createdAt: createdAt,
            },
            {
                metricName: 'active_users',
                metricValue: activeUsers,
                date: dateString,
                createdAt: createdAt,
            }
        );
    }

    await db.insert(analytics).values(sampleAnalytics);
    
    console.log('✅ Analytics seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});