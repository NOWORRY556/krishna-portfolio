import { db } from '@/db';
import { projects } from '@/db/schema';

async function main() {
    const userIds = ['admin-user-1', 'user-1', 'user-2', 'user-3', 'user-4', 'user-5'];
    const statuses = ['active', 'active', 'active', 'active', 'active', 'completed', 'completed', 'completed', 'archived', 'archived'];
    
    const getRandomDate = (daysAgo: number) => {
        const date = new Date();
        date.setDate(date.getDate() - daysAgo);
        return date.toISOString();
    };

    const sampleProjects = [
        // admin-user-1 projects (4 projects)
        {
            userId: 'admin-user-1',
            title: 'E-commerce Platform Redesign',
            description: 'Complete overhaul of the existing e-commerce platform with modern UI/UX, improved checkout flow, and mobile optimization.',
            status: 'active',
            createdAt: getRandomDate(58),
            updatedAt: getRandomDate(2),
        },
        {
            userId: 'admin-user-1',
            title: 'API Gateway Migration',
            description: 'Migrate legacy API services to a unified gateway architecture with improved rate limiting and authentication.',
            status: 'active',
            createdAt: getRandomDate(45),
            updatedAt: getRandomDate(5),
        },
        {
            userId: 'admin-user-1',
            title: 'Customer Analytics Dashboard',
            description: 'Build comprehensive analytics dashboard for tracking customer behavior, conversion rates, and revenue metrics.',
            status: 'completed',
            createdAt: getRandomDate(52),
            updatedAt: getRandomDate(12),
        },
        {
            userId: 'admin-user-1',
            title: 'Legacy System Decommissioning',
            description: 'Safely decommission old monolithic system after successful migration to microservices architecture.',
            status: 'archived',
            createdAt: getRandomDate(60),
            updatedAt: getRandomDate(30),
        },

        // user-1 projects (4 projects)
        {
            userId: 'user-1',
            title: 'Mobile App Development',
            description: 'Native iOS and Android application for seamless customer experience with offline capabilities and push notifications.',
            status: 'active',
            createdAt: getRandomDate(42),
            updatedAt: getRandomDate(1),
        },
        {
            userId: 'user-1',
            title: 'Payment Integration Suite',
            description: 'Integrate multiple payment gateways including Stripe, PayPal, and Apple Pay with unified reconciliation system.',
            status: 'active',
            createdAt: getRandomDate(38),
            updatedAt: getRandomDate(3),
        },
        {
            userId: 'user-1',
            title: 'User Authentication Overhaul',
            description: 'Implement modern authentication system with OAuth2, SSO, and multi-factor authentication support.',
            status: 'completed',
            createdAt: getRandomDate(50),
            updatedAt: getRandomDate(18),
        },
        {
            userId: 'user-1',
            title: 'Database Performance Optimization',
            description: 'Query optimization, indexing strategy, and caching implementation for improved database performance.',
            status: 'completed',
            createdAt: getRandomDate(55),
            updatedAt: getRandomDate(25),
        },

        // user-2 projects (4 projects)
        {
            userId: 'user-2',
            title: 'Content Management System',
            description: 'Headless CMS implementation for managing blog posts, documentation, and marketing content across multiple channels.',
            status: 'active',
            createdAt: getRandomDate(35),
            updatedAt: getRandomDate(4),
        },
        {
            userId: 'user-2',
            title: 'Email Marketing Automation',
            description: 'Build automated email campaigns with segmentation, A/B testing, and comprehensive analytics tracking.',
            status: 'active',
            createdAt: getRandomDate(28),
            updatedAt: getRandomDate(6),
        },
        {
            userId: 'user-2',
            title: 'Search Engine Optimization',
            description: 'Comprehensive SEO audit and implementation including meta tags, structured data, and performance optimization.',
            status: 'active',
            createdAt: getRandomDate(22),
            updatedAt: getRandomDate(7),
        },
        {
            userId: 'user-2',
            title: 'Social Media Integration',
            description: 'Connect social media platforms for seamless content sharing and social login capabilities.',
            status: 'archived',
            createdAt: getRandomDate(48),
            updatedAt: getRandomDate(35),
        },

        // user-3 projects (4 projects)
        {
            userId: 'user-3',
            title: 'Inventory Management System',
            description: 'Real-time inventory tracking with automatic reordering, warehouse management, and supplier integration.',
            status: 'active',
            createdAt: getRandomDate(40),
            updatedAt: getRandomDate(8),
        },
        {
            userId: 'user-3',
            title: 'Customer Support Portal',
            description: 'Self-service customer support portal with ticketing system, knowledge base, and live chat integration.',
            status: 'completed',
            createdAt: getRandomDate(47),
            updatedAt: getRandomDate(20),
        },
        {
            userId: 'user-3',
            title: 'Shipping & Logistics Platform',
            description: 'Multi-carrier shipping integration with real-time tracking, label generation, and automated fulfillment.',
            status: 'active',
            createdAt: getRandomDate(33),
            updatedAt: getRandomDate(9),
        },
        {
            userId: 'user-3',
            title: 'Vendor Management Portal',
            description: 'Portal for managing vendor relationships, purchase orders, and payment processing with automated workflows.',
            status: 'archived',
            createdAt: getRandomDate(56),
            updatedAt: getRandomDate(40),
        },

        // user-4 projects (4 projects)
        {
            userId: 'user-4',
            title: 'Machine Learning Recommendation Engine',
            description: 'AI-powered product recommendation system using collaborative filtering and user behavior analysis.',
            status: 'active',
            createdAt: getRandomDate(30),
            updatedAt: getRandomDate(10),
        },
        {
            userId: 'user-4',
            title: 'Data Warehouse Implementation',
            description: 'Build centralized data warehouse with ETL pipelines for business intelligence and reporting.',
            status: 'active',
            createdAt: getRandomDate(25),
            updatedAt: getRandomDate(11),
        },
        {
            userId: 'user-4',
            title: 'Fraud Detection System',
            description: 'Real-time fraud detection using machine learning models to identify suspicious transactions and patterns.',
            status: 'completed',
            createdAt: getRandomDate(44),
            updatedAt: getRandomDate(22),
        },
        {
            userId: 'user-4',
            title: 'A/B Testing Framework',
            description: 'Statistical A/B testing platform for experiments on features, UI changes, and pricing strategies.',
            status: 'archived',
            createdAt: getRandomDate(53),
            updatedAt: getRandomDate(38),
        },

        // user-5 projects (3 projects)
        {
            userId: 'user-5',
            title: 'Microservices Architecture Migration',
            description: 'Break down monolithic application into scalable microservices with API gateway and service mesh.',
            status: 'active',
            createdAt: getRandomDate(36),
            updatedAt: getRandomDate(13),
        },
        {
            userId: 'user-5',
            title: 'CI/CD Pipeline Enhancement',
            description: 'Implement robust CI/CD pipelines with automated testing, security scanning, and deployment automation.',
            status: 'active',
            createdAt: getRandomDate(20),
            updatedAt: getRandomDate(14),
        },
        {
            userId: 'user-5',
            title: 'Infrastructure Monitoring Setup',
            description: 'Comprehensive monitoring solution with Prometheus, Grafana, and alerting for infrastructure health.',
            status: 'completed',
            createdAt: getRandomDate(41),
            updatedAt: getRandomDate(28),
        },
    ];

    await db.insert(projects).values(sampleProjects);
    
    console.log('✅ Projects seeder completed successfully - 23 projects created');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});