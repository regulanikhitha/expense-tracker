const { exec } = require('child_process');

exec('netstat -ano | findstr :3000', (err, stdout, stderr) => {
    if (err) {
        console.log('Port 3000 is free.');
        return;
    }

    const lines = stdout.trim().split('\n');
    lines.forEach(line => {
        const parts = line.trim().split(/\s+/);
        const pid = parts[parts.length - 1];

        if (pid && pid !== '0') {
            console.log(`Killing PID ${pid} on port 3000...`);
            exec(`taskkill /F /PID ${pid}`, (killErr, killStdout) => {
                if (killErr) {
                    console.error(`Failed to kill ${pid}: ${killErr.message}`);
                } else {
                    console.log(`Successfully killed process ${pid}`);
                }
            });
        }
    });
});
