/* ==================== FLUJO 1: RESIDENTE ==================== */
async function loadMyPayments() {
    const tbody = document.getElementById('myPaymentsTable');
    tbody.innerHTML = '<tr><td colspan="4">Consultando historial financiero...</td></tr>';
    try {
        const token = getJwtToken();
        const response = await fetch(`${API_URL}/payments/me`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const result = await response.json();
        tbody.innerHTML = '';

        if (!result.data || result.data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" class="text-center text-muted">Aún no has registrado ningún comprobante de pago.</td></tr>';
            return;
        }

        result.data.forEach(p => {
            let badgeClass = p.status === 'APPROVED' ? 'badge-custom badge-custom-success' : 
                             p.status === 'REJECTED' ? 'badge-custom badge-custom-danger' : 
                             'badge-custom badge-custom-warning';
            let statusText = p.status === 'APPROVED' ? 'Aprobado' : 
                             p.status === 'REJECTED' ? 'Rechazado' : 
                             'Pendiente';
            tbody.innerHTML += `
                <tr>
                    <td>${new Date(p.payment_date).toLocaleDateString()}</td>
                    <td><strong>$${p.amount_paid}</strong></td>
                    <td><span class="${badgeClass}">${statusText}</span></td>
                    <td><small class="text-muted">${p.manager_feedback || 'Sin comentarios todavía'}</small></td>
                </tr>
            `;
        });
    } catch (e) { 
        tbody.innerHTML = '<tr><td colspan="4" class="text-danger">Error.</td></tr>'; 
    }
}

async function uploadPayment(e) {
    e.preventDefault();
    const formData = new FormData();
    formData.append('unitId', 1); // Forzado al depto de prueba para la demo
    formData.append('amountPaid', document.getElementById('resAmount').value);
    formData.append('paymentDate', document.getElementById('resDate').value);
    formData.append('residentNote', document.getElementById('resNote').value);
    formData.append('receipt', document.getElementById('resFile').files[0]);

    try {
        const token = getJwtToken();
        const response = await fetch(`${API_URL}/payments/upload`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` },
            body: formData // Importante: No definir content-type, fetch se encarga con FormData
        });
        if (response.ok) {
            alert('Comprobante enviado exitosamente a revisión.');
            document.getElementById('paymentForm').reset();
            document.getElementById('resDate').value = new Date().toISOString().split('T')[0];
            loadMyPayments();
        } else { 
            alert('Error al procesar archivo.'); 
        }
    } catch (err) { 
        alert('Fallo en la carga del archivo.'); 
    }
}
