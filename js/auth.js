// Helper to speed up testing
function quickLogin(email) {
    document.getElementById('email').value = email;
    login();
}

// Centralized authentication logic
async function login() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ identifier: email, password: password })
        });
        const data = await response.json();

        if (!response.ok) return alert('Error: ' + data.error);

        // Save session data in localStorage (using functions from api.js)
        setSession(data.token, data.user);

        // Redirect based on User Role (RBAC)
        if (data.user.role === 'RESIDENTE') {
            window.location.href = 'resident.html';
        } else if (data.user.role === 'GESTOR') {
            window.location.href = 'manager.html';
        } else if (data.user.role === 'SUPER_ADMIN') {
            window.location.href = 'admin.html';
        } else {
            alert('Rol no reconocido.');
            clearSession();
        }

    } catch (error) {
        alert('Fallo de red o servidor apagado.');
    }
}
