import { db } from '@/db';
import { notifications } from '@/db/schema';

async function main() {
    const now = new Date();
    const getRandomDate = (daysAgo: number) => {
        const date = new Date(now);
        date.setDate(date.getDate() - daysAgo);
        return date.toISOString();
    };

    const sampleNotifications = [
        // admin-user-1 notifications (7 notifications)
        {
            userId: 'admin-user-1',
            title: 'System Update Completed',
            message: 'The scheduled system maintenance has been completed successfully. All services are now running normally.',
            read: true,
            createdAt: getRandomDate(13),
        },
        {
            userId: 'admin-user-1',
            title: 'New User Registration',
            message: 'A new user has registered: user-5@example.com. Please review their account details.',
            read: true,
            createdAt: getRandomDate(12),
        },
        {
            userId: 'admin-user-1',
            title: 'Security Alert',
            message: 'Multiple failed login attempts detected from IP 192.168.1.100. Security measures have been activated.',
            read: true,
            createdAt: getRandomDate(10),
        },
        {
            userId: 'admin-user-1',
            title: 'Database Backup Completed',
            message: 'Automated database backup has completed successfully. Backup size: 2.4 GB.',
            read: false,
            createdAt: getRandomDate(8),
        },
        {
            userId: 'admin-user-1',
            title: 'Performance Report Available',
            message: 'Your monthly system performance report is now available for review in the analytics dashboard.',
            read: true,
            createdAt: getRandomDate(5),
        },
        {
            userId: 'admin-user-1',
            title: 'User Report Generated',
            message: 'The user activity report for Q1 2024 has been generated and is ready for download.',
            read: false,
            createdAt: getRandomDate(3),
        },
        {
            userId: 'admin-user-1',
            title: 'API Rate Limit Warning',
            message: 'API usage has reached 85% of the rate limit. Consider upgrading your plan or optimizing requests.',
            read: true,
            createdAt: getRandomDate(1),
        },

        // user-1 notifications (6 notifications)
        {
            userId: 'user-1',
            title: 'Welcome to the Platform!',
            message: 'Thank you for joining us! Complete your profile to get started with all features.',
            read: true,
            createdAt: getRandomDate(14),
        },
        {
            userId: 'user-1',
            title: 'Project Created Successfully',
            message: 'Your project "E-Commerce Platform" has been created successfully and is ready for collaboration.',
            read: true,
            createdAt: getRandomDate(11),
        },
        {
            userId: 'user-1',
            title: 'Team Invitation Received',
            message: 'You have been invited to join the "Marketing Campaign" team by admin-user-1.',
            read: true,
            createdAt: getRandomDate(9),
        },
        {
            userId: 'user-1',
            title: 'Comment on Your Post',
            message: 'user-2 commented on your post: "Great insights on the API design patterns!"',
            read: false,
            createdAt: getRandomDate(6),
        },
        {
            userId: 'user-1',
            title: 'Weekly Summary Available',
            message: 'Your weekly activity summary is ready. You completed 5 tasks this week!',
            read: true,
            createdAt: getRandomDate(4),
        },
        {
            userId: 'user-1',
            title: 'Password Change Reminder',
            message: 'It has been 60 days since your last password change. We recommend updating your password for security.',
            read: false,
            createdAt: getRandomDate(2),
        },

        // user-2 notifications (7 notifications)
        {
            userId: 'user-2',
            title: 'Account Verified Successfully',
            message: 'Your email address has been verified. You now have full access to all platform features.',
            read: true,
            createdAt: getRandomDate(13),
        },
        {
            userId: 'user-2',
            title: 'Task Assigned to You',
            message: 'A new task "Update documentation" has been assigned to you in the Development project.',
            read: true,
            createdAt: getRandomDate(11),
        },
        {
            userId: 'user-2',
            title: 'Milestone Achieved',
            message: 'Congratulations! You have completed 10 projects. Keep up the great work!',
            read: true,
            createdAt: getRandomDate(10),
        },
        {
            userId: 'user-2',
            title: 'New Message from user-3',
            message: 'user-3 sent you a message: "Can we schedule a call to discuss the API integration?"',
            read: false,
            createdAt: getRandomDate(7),
        },
        {
            userId: 'user-2',
            title: 'Project Deadline Approaching',
            message: 'The deadline for "Mobile App Redesign" is in 3 days. Make sure to complete your assigned tasks.',
            read: true,
            createdAt: getRandomDate(5),
        },
        {
            userId: 'user-2',
            title: 'File Shared With You',
            message: 'user-4 shared a file "Design_Mockups_v2.pdf" with you in the Design project.',
            read: false,
            createdAt: getRandomDate(3),
        },
        {
            userId: 'user-2',
            title: 'System Maintenance Scheduled',
            message: 'Scheduled maintenance will occur on Sunday at 2:00 AM. The platform will be unavailable for approximately 1 hour.',
            read: true,
            createdAt: getRandomDate(1),
        },

        // user-3 notifications (6 notifications)
        {
            userId: 'user-3',
            title: 'Profile Picture Updated',
            message: 'Your profile picture has been updated successfully.',
            read: true,
            createdAt: getRandomDate(12),
        },
        {
            userId: 'user-3',
            title: 'New Feature Available',
            message: 'Check out our new collaboration features! You can now share projects with external users.',
            read: true,
            createdAt: getRandomDate(10),
        },
        {
            userId: 'user-3',
            title: 'Payment Successful',
            message: 'Your payment of $29.99 for the Pro plan has been processed successfully.',
            read: true,
            createdAt: getRandomDate(9),
        },
        {
            userId: 'user-3',
            title: 'Project Status Changed',
            message: 'The status of "Website Redesign" has been changed to "In Review" by admin-user-1.',
            read: false,
            createdAt: getRandomDate(6),
        },
        {
            userId: 'user-3',
            title: 'Reminder: Complete Your Tasks',
            message: 'You have 3 pending tasks in the "Q1 Goals" project. Please review and update their status.',
            read: false,
            createdAt: getRandomDate(4),
        },
        {
            userId: 'user-3',
            title: 'Security Update',
            message: 'We have updated our security features. Your account is now protected with enhanced encryption.',
            read: true,
            createdAt: getRandomDate(2),
        },

        // user-4 notifications (6 notifications)
        {
            userId: 'user-4',
            title: 'Welcome Gift Unlocked',
            message: 'As a new member, you have unlocked 1 month of Pro features for free. Enjoy!',
            read: true,
            createdAt: getRandomDate(13),
        },
        {
            userId: 'user-4',
            title: 'Task Completed',
            message: 'Your task "Implement login functionality" has been marked as completed by user-1.',
            read: true,
            createdAt: getRandomDate(11),
        },
        {
            userId: 'user-4',
            title: 'Feedback Request',
            message: 'We would love to hear your feedback on the new dashboard design. Please take a moment to complete our survey.',
            read: true,
            createdAt: getRandomDate(8),
        },
        {
            userId: 'user-4',
            title: 'Subscription Renewal',
            message: 'Your Pro subscription will renew on March 15, 2024. Update your payment method if needed.',
            read: false,
            createdAt: getRandomDate(5),
        },
        {
            userId: 'user-4',
            title: 'New Project Invitation',
            message: 'You have been invited to collaborate on "AI Integration Project" by user-2.',
            read: true,
            createdAt: getRandomDate(3),
        },
        {
            userId: 'user-4',
            title: 'Storage Limit Warning',
            message: 'You are using 450 MB of your 500 MB storage limit. Consider upgrading your plan for more space.',
            read: false,
            createdAt: getRandomDate(1),
        },

        // user-5 notifications (6 notifications)
        {
            userId: 'user-5',
            title: 'Email Verification Required',
            message: 'Please verify your email address to access all features. Check your inbox for the verification link.',
            read: true,
            createdAt: getRandomDate(14),
        },
        {
            userId: 'user-5',
            title: 'Tutorial: Getting Started',
            message: 'New to the platform? Check out our interactive tutorial to learn about key features and workflows.',
            read: true,
            createdAt: getRandomDate(12),
        },
        {
            userId: 'user-5',
            title: 'First Project Created',
            message: 'Congratulations on creating your first project! Add team members to start collaborating.',
            read: true,
            createdAt: getRandomDate(9),
        },
        {
            userId: 'user-5',
            title: 'Activity Summary',
            message: 'You have been active for 7 days. Keep up the momentum and explore more features!',
            read: true,
            createdAt: getRandomDate(7),
        },
        {
            userId: 'user-5',
            title: 'Notification Settings Updated',
            message: 'Your notification preferences have been saved successfully.',
            read: false,
            createdAt: getRandomDate(4),
        },
        {
            userId: 'user-5',
            title: 'New Connection Request',
            message: 'user-3 wants to connect with you. View their profile and accept or decline the request.',
            read: false,
            createdAt: getRandomDate(1),
        },
    ];

    await db.insert(notifications).values(sampleNotifications);
    
    console.log('✅ Notifications seeder completed successfully - 38 notifications created');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});