const { Worker } = require('bullmq');
const { User } = require('../models');

console.log("👷 Product Worker starting...");

const worker = new Worker('product-queue', async job => {
    if (job.name === 'productCreated') {
        const { productId, name, userId } = job.data;

        console.log(`\n🔔 [EDA EVENT] New product added: ${name} (ID: ${productId}) by User: ${userId}`);

        try {
            // 1. Find the user
            const user = await User.findByPk(userId);
            if (!user) {
                console.error(`❌ User not found for ID: ${userId}`);
                return;
            }

            // 2. Simulate sending an email
            console.log(`📧 [ASYNC] Sending confirmation email to ${user.email}...`);
            await new Promise(res => setTimeout(res, 2000)); // Simulate delay
            console.log(`✅ [ASYNC] Email sent to ${user.email} for product "${name}"`);

            // 3. Simulate another async operation (e.g., updating user stats)
            console.log(`📊 [ASYNC] Updating product stats for User: ${user.name}...`);
            // In a real app, you might do: await user.increment('product_count');
            console.log(`✅ [ASYNC] Stats updated for User ID: ${userId}`);

        } catch (err) {
            console.error(`❌ Error processing job ${job.id}:`, err);
        }
    }
}, {
    connection: {
        host: process.env.REDIS_HOST || '127.0.0.1',
        port: process.env.REDIS_PORT || 6379,
    }
});

worker.on('completed', job => {
    console.log(`🏁 Job ${job.id} completed successfully`);
});

worker.on('failed', (job, err) => {
    console.log(`💥 Job ${job.id} failed with error: ${err.message}`);
});

module.exports = worker;
