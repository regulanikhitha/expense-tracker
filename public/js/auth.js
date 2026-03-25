document.addEventListener('DOMContentLoaded', () => {
    const authForm = document.getElementById('auth-form');
    const authTitle = document.getElementById('auth-title');
    const authSwitchText = document.getElementById('auth-switch-text');
    const authSwitchBtn = document.getElementById('auth-switch-btn');
    const submitBtn = authForm.querySelector('button');

    const emailGroup = document.getElementById('email-group');

    let isLogin = true;

    // Toggle between Login and Register
    authSwitchBtn.addEventListener('click', (e) => {
        e.preventDefault();
        isLogin = !isLogin;

        if (isLogin) {
            authTitle.innerText = 'Login';
            submitBtn.innerText = 'Login';
            authSwitchText.innerText = "Don't have an account?";
            authSwitchBtn.innerText = 'Register';
            emailGroup.style.display = 'none';
            document.getElementById('email').required = false;
        } else {
            authTitle.innerText = 'Register';
            submitBtn.innerText = 'Register';
            authSwitchText.innerText = "Already have an account?";
            authSwitchBtn.innerText = 'Login';
            emailGroup.style.display = 'block';
            document.getElementById('email').required = true;
        }
    });

    // Handle Form Submit
    authForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const email = document.getElementById('email').value;

        const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
        const payload = isLogin ? { username, password } : { username, email, password };

        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (response.ok) {
                if (isLogin) {
                    Utils.showToast('Login Successful!', 'success');
                    setTimeout(() => window.location.href = 'dashboard.html', 1000);
                } else {
                    Utils.showToast('Registration Successful! Please login.', 'success');
                    // Switch to login view
                    authSwitchBtn.click();
                }
            } else {
                Utils.showToast(data.error || 'Authentication failed', 'danger');
            }
        } catch (error) {
            console.error(error);
            Utils.showToast('Network error', 'danger');
        }
    });
});
