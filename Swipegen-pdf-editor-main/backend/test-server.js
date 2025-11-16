// Simple test script to verify backend is working
const http = require('http');

const testBackend = () => {
    console.log('Testing backend connection...\n');
    
    const options = {
        hostname: 'localhost',
        port: 5000,
        path: '/api/health',
        method: 'GET'
    };

    const req = http.request(options, (res) => {
        console.log(`✅ Status Code: ${res.statusCode}`);
        console.log(`✅ Headers:`, res.headers);
        
        let data = '';
        res.on('data', (chunk) => {
            data += chunk;
        });
        
        res.on('end', () => {
            console.log(`✅ Response: ${data}`);
            if (res.statusCode === 200) {
                console.log('\n🎉 Backend is working correctly!');
                process.exit(0);
            } else {
                console.log('\n❌ Backend returned error status');
                process.exit(1);
            }
        });
    });

    req.on('error', (error) => {
        console.error('❌ Error connecting to backend:');
        console.error(`   ${error.message}`);
        console.error('\n💡 Make sure the server is running:');
        console.error('   1. Open terminal');
        console.error('   2. cd to backend folder');
        console.error('   3. Run: node server.js');
        process.exit(1);
    });

    req.end();
};

// Run test
testBackend();


