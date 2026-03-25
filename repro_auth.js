const http = require('http');

function postRequest(path, data) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: path,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(JSON.stringify(data))
            }
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                resolve({ status: res.statusCode, body: body });
            });
        });

        req.on('error', (e) => reject(e));
        req.write(JSON.stringify(data));
        req.end();
    });
}

const fs = require('fs');

async function test() {
    console.log("Testing Registration...");
    const username = "testuser_" + Date.now();
    const email = "test_" + Date.now() + "@example.com";
    const password = "password123";

    try {
        const regRes = await postRequest('/api/auth/register', { username, email, password });
        const logMsg = `Register Response:\nStatus: ${regRes.status}\nBody: ${regRes.body}\n`;
        console.log(logMsg);
        fs.writeFileSync('repro_log.txt', logMsg, 'utf8');

        if (regRes.status === 200) {
            console.log("Registration successful. Testing Login...");
            const loginRes = await postRequest('/api/auth/login', { username, password });
            const loginMsg = `Login Response:\nStatus: ${loginRes.status}\nBody: ${loginRes.body}\n`;
            console.log(loginMsg);
            fs.appendFileSync('repro_log.txt', loginMsg, 'utf8');
        } else {
            console.log("Registration failed, skipping login.");
        }
    } catch (e) {
        console.error("Request failed:", e.message);
        fs.writeFileSync('repro_log.txt', "Request failed: " + e.message, 'utf8');
    }
}

test();
