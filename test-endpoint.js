const http = require('http');

const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/MCE/host-location/SGDC-MON-01',
    method: 'GET',
    timeout: 10000
};

const req = http.request(options, (res) => {
    let data = '';

    console.log(`STATUS: ${res.statusCode}`);
    console.log(`HEADERS:`, JSON.stringify(res.headers));

    res.on('data', (chunk) => {
        data += chunk;
    });

    res.on('end', () => {
        console.log('BODY:');
        try {
            console.log(JSON.stringify(JSON.parse(data), null, 2));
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
    console.error('REQUEST TIMEOUT after 10 seconds');
    req.destroy();
    process.exit(1);
});

console.log('Testing endpoint: GET /api/MCE/host-location/SGDC-MON-01');
console.log('Timeout: 10 seconds\n');
req.end();
