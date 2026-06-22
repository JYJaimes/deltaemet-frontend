/* ==================== FLUJO 3: ADMIN MAESTRO ==================== */
async function loadAllUsers() {
    const tbody = document.getElementById('allUsersTable');
    try {
        const token = getJwtToken();
        const response = await fetch(`${API_URL}/users/all`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const result = await response.json();
        tbody.innerHTML = '';
        result.data.forEach(u => {
            let roleClass = u.role === 'SUPER_ADMIN' ? 'badge-custom badge-custom-danger' : 
                            u.role === 'GESTOR' ? 'badge-custom badge-custom-info' : 
                            'badge-custom badge-custom-success';
            let statusClass = u.account_status === 'ACTIVE' ? 'badge-custom badge-custom-success' : 
                              u.account_status === 'PENDING' ? 'badge-custom badge-custom-warning' : 
                              'badge-custom badge-custom-secondary';
            tbody.innerHTML += `
                <tr>
                    <td><span class="text-muted">#${u.id}</span></td>
                    <td><strong>${u.email}</strong></td>
                    <td><span class="${roleClass}">${u.role}</span></td>
                    <td><span class="${statusClass}">${u.account_status}</span></td>
                </tr>
            `;
        });
    } catch (e) { 
        tbody.innerHTML = 'Error de administración.'; 
    }
}
