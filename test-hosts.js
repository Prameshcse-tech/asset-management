const http = require('http');

const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/MCE/hosts',
    method: 'GET',
    timeout: 10000
};

const req = http.request(options, (res) => {
    let data = '';

    console.log(`STATUS: ${res.statusCode}`);

    res.on('data', (chunk) => {
        data += chunk;
    });

    res.on('end', () => {
        try {
            const parsed = JSON.parse(data);
            console.log('Available hosts for MCE:');
            if (parsed.data && parsed.data.length > 0) {
                parsed.data.forEach(h => console.log(`  - ${h.name || h.host}`));
            } else {
                console.log('No hosts found');
            }
        } catch (e) {
            console.log(data);
        }
        process.exit(0);
    });
});

req.on('error', (error) => {
    console.error('ERROR:', error.message);
    process.exit(1);
});

req.on('timeout', () => {
    console.error('REQUEST TIMEOUT');
    req.destroy();
    process.exit(1);
});

req.end();
