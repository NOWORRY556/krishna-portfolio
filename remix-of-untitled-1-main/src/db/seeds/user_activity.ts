import { db } from '@/db';
import { userActivity } from '@/db/schema';

async function main() {
    const now = new Date();
    const userIds = ['admin-user-1', 'user-1', 'user-2', 'user-3', 'user-4', 'user-5'];
    
    const sampleActivities = [
        // Day 1 (7 days ago)
        {
            userId: 'admin-user-1',
            activityType: 'login',
            description: 'Logged in from Chrome on Windows',
            createdAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000 - 2 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 'admin-user-1',
            activityType: 'view_page',
            description: 'Viewed dashboard overview page',
            createdAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000 - 1.5 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 'user-1',
            activityType: 'login',
            description: 'Logged in from Safari on macOS',
            createdAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000 - 1 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 'user-2',
            activityType: 'create_project',
            description: 'Created new project "Mobile App Redesign"',
            createdAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000 - 30 * 60 * 1000).toISOString(),
        },
        {
            userId: 'user-3',
            activityType: 'login',
            description: 'Logged in from Firefox on Linux',
            createdAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        },
        
        // Day 2 (6 days ago)
        {
            userId: 'admin-user-1',
            activityType: 'settings_change',
            description: 'Updated notification preferences',
            createdAt: new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000 - 3 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 'user-1',
            activityType: 'view_page',
            description: 'Viewed projects list page',
            createdAt: new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000 - 2.5 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 'user-2',
            activityType: 'update_profile',
            description: 'Updated profile picture and bio',
            createdAt: new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000 - 2 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 'user-4',
            activityType: 'login',
            description: 'Logged in from Chrome on Android',
            createdAt: new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000 - 1 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 'user-5',
            activityType: 'create_project',
            description: 'Created new project "E-commerce Platform"',
            createdAt: new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000 - 30 * 60 * 1000).toISOString(),
        },
        
        // Day 3 (5 days ago)
        {
            userId: 'admin-user-1',
            activityType: 'export_data',
            description: 'Exported user analytics report for Q4 2024',
            createdAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000 - 4 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 'user-1',
            activityType: 'delete_item',
            description: 'Deleted draft project "Old Website"',
            createdAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000 - 3 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 'user-2',
            activityType: 'view_page',
            description: 'Viewed team members page',
            createdAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000 - 2 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 'user-3',
            activityType: 'update_profile',
            description: 'Changed email notification settings',
            createdAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000 - 1.5 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 'user-4',
            activityType: 'create_project',
            description: 'Created new project "API Documentation"',
            createdAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000 - 1 * 60 * 60 * 1000).toISOString(),
        },
        
        // Day 4 (4 days ago)
        {
            userId: 'admin-user-1',
            activityType: 'login',
            description: 'Logged in from Chrome on macOS',
            createdAt: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000 - 3 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 'admin-user-1',
            activityType: 'view_page',
            description: 'Viewed system settings page',
            createdAt: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000 - 2.5 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 'user-1',
            activityType: 'settings_change',
            description: 'Enabled two-factor authentication',
            createdAt: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000 - 2 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 'user-5',
            activityType: 'login',
            description: 'Logged in from Edge on Windows',
            createdAt: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000 - 1 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 'user-3',
            activityType: 'export_data',
            description: 'Exported project timeline report',
            createdAt: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000 - 30 * 60 * 1000).toISOString(),
        },
        
        // Day 5 (3 days ago)
        {
            userId: 'user-2',
            activityType: 'login',
            description: 'Logged in from Chrome on Windows',
            createdAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000 - 4 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 'user-2',
            activityType: 'view_page',
            description: 'Viewed analytics dashboard',
            createdAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000 - 3.5 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 'user-4',
            activityType: 'delete_item',
            description: 'Deleted completed task "Update documentation"',
            createdAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000 - 2 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 'user-5',
            activityType: 'update_profile',
            description: 'Updated contact phone number',
            createdAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000 - 1 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 'admin-user-1',
            activityType: 'settings_change',
            description: 'Modified user role permissions',
            createdAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000 - 30 * 60 * 1000).toISOString(),
        },
        
        // Day 6 (2 days ago)
        {
            userId: 'user-1',
            activityType: 'login',
            description: 'Logged in from Safari on iPhone',
            createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000 - 5 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 'user-3',
            activityType: 'create_project',
            description: 'Created new project "Marketing Campaign Q1"',
            createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000 - 3 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 'user-4',
            activityType: 'view_page',
            description: 'Viewed billing and invoices page',
            createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000 - 2 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 'admin-user-1',
            activityType: 'export_data',
            description: 'Exported complete user activity log',
            createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000 - 1 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 'user-5',
            activityType: 'settings_change',
            description: 'Changed timezone to Pacific Standard Time',
            createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000 - 30 * 60 * 1000).toISOString(),
        },
        
        // Day 7 (1 day ago)
        {
            userId: 'user-2',
            activityType: 'login',
            description: 'Logged in from Firefox on macOS',
            createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000 - 6 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 'user-1',
            activityType: 'delete_item',
            description: 'Deleted archived project "Legacy System"',
            createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000 - 4 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 'user-3',
            activityType: 'view_page',
            description: 'Viewed API documentation page',
            createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000 - 3 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 'user-4',
            activityType: 'update_profile',
            description: 'Updated job title and department',
            createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000 - 2 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 'admin-user-1',
            activityType: 'view_page',
            description: 'Viewed user management console',
            createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000 - 1 * 60 * 60 * 1000).toISOString(),
        },
    ];

    await db.insert(userActivity).values(sampleActivities);
    
    console.log('✅ User activity seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});