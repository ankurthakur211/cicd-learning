const redis = require('../config/redis');

console.log("🔊 Redis Stream Listener starting...");

const listenToStream = async () => {
    let lastId = '$'; // Start from new events

    while (true) {
        try {
            // XREAD BLOCK 0 STREAMS product_stream $
            const results = await redis.xread('BLOCK', 0, 'STREAMS', 'product_stream', lastId);

            if (!results) continue;

            const [stream, messages] = results[0];

            for (const [id, fields] of messages) {
                // Convert array [key, value, key, value] to object
                const data = {};
                for (let i = 0; i < fields.length; i += 2) {
                    data[fields[i]] = fields[i + 1];
                }

                console.log(`\n🌊 [STREAM EVENT] ID: ${id}`);
                console.log(`   Type: ${data.event}`);
                console.log(`   Data: Product "${data.name}" added by User ${data.user_id}`);

                lastId = id;
            }
        } catch (err) {
            console.error("❌ Stream reading error:", err);
            await new Promise(res => setTimeout(res, 5000)); // Wait before retry
        }
    }
};

listenToStream();
