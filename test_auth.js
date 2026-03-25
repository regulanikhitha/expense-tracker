const fetch = require('node-fetch'); // You might need to install node-fetch if not present, but for now we'll assume it might be available or we can use http module.
// Actually, since this is a user environment, let's use the built-in http module to avoid dependency issues if node-fetch isn't there.
const http = require('http');

function request(path, method, body) {
    return new Promise((resolve, reject) => {
        const data = JSON.stringify(body);
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: '/api/auth' + path,
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': data ? data.length : 0
            }
        };

        const req = http.request(options, (res) => {
            let responseBody = '';
            res.on('data', (chunk) => {
                responseBody += chunk;
            });
            res.on('end', () => {
                try {
                    const parsed = JSON.parse(responseBody);
                    resolve({ status: res.statusCode, body: parsed });
                } catch (e) {
                    resolve({ status: res.statusCode, body: responseBody });
                }
            });
        });

        req.on('error', (error) => {
            reject(error);
        });

        if (data) {
            req.write(data);
        }
        req.end();
    });
}

async function testAuth() {
    console.log('--- Starting Auth Tests ---');

    // 1. Test Registration
    const testUser = {
        username: 'test_user_' + Date.now(),
        email: 'test' + Date.now() + '@example.com',
        password: 'password123'
    };

    console.log(`\n1. Registering user: ${testUser.username}`);
    try {
        const regRes = await request('/register', 'POST', testUser);
        console.log('Status:', regRes.status);
        console.log('Response:', regRes.body);

        if (regRes.status !== 201) {
            console.error('Registration Failed!');
            return;
        }
    } catch (e) {
        console.error('Connection Failed. Is the server running?', e.message);
        return;
    }

    // 2. Test Login
    console.log(`\n2. Logging in user: ${testUser.username}`);
    try {
        const loginRes = await request('/login', 'POST', {
            username: testUser.username,
            password: testUser.password
        });
        console.log('Status:', loginRes.status);
        console.log('Response:', loginRes.body);

        if (loginRes.status === 200) {
            console.log('\nSUCCESS: Login and Registration are working correctly on the backend.');
        } else {
            console.error('\nFAILURE: Login failed.');
        }
    } catch (e) {
        console.error('Login Request Failed', e.message);
    }
}

// Wait for server to start if running via npm start concurrently (manually handled by user usually, but here we just run it)
setTimeout(testAuth, 1000);
