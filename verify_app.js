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

async function test() {
    console.log("----------------------------------------");
    console.log("Verifying Application Status...");
    console.log("----------------------------------------");

    // 1. Test Registration
    const username = "verify_user_" + Date.now();
    const email = "verify_" + Date.now() + "@example.com";
    const password = "password123";

    try {
        console.log(`Attempting to Register user: ${username}`);
        const regRes = await postRequest('/api/auth/register', { username, email, password });
        console.log(`Registration Response Status: ${regRes.status}`);

        if (regRes.status === 200) {
            console.log("✅ Registration SUCCESS");

            // 2. Test Login
            console.log(`Attempting to Login...`);
            const loginRes = await postRequest('/api/auth/login', { username, password });
            console.log(`Login Response Status: ${loginRes.status}`);

            if (loginRes.status === 200) {
                console.log("✅ Login SUCCESS");
                console.log("----------------------------------------");
                console.log("The application is running correctly on http://localhost:3000");
                console.log("You can open this URL in your browser to use the app.");
            } else {
                console.log("❌ Login FAILED");
                console.log("Body:", loginRes.body);
            }
        } else {
            console.log("❌ Registration FAILED");
            console.log("Body:", regRes.body);
        }
    } catch (e) {
        console.error("❌ Request Failed (Server might be down):", e.message);
    }
}

test();
