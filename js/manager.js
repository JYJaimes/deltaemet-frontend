/* ==================== FLUJO 2: GESTOR (REQUERIMIENTO CORE) ==================== */
function resetManagerFlow() {
    document.getElementById('buildingCard').classList.remove('selected-card');
    document.getElementById('residentsStep').classList.add('d-none');
    document.getElementById('detailsStep').classList.add('d-none');
}

function selectBuilding() {
    document.getElementById('buildingCard').classList.add('selected-card');
    document.getElementById('residentsStep').classList.remove('d-none');
    document.getElementById('detailsStep').classList.add('d-none');

    const group = document.getElementById('residentsListGroup');
    // Mock estructural para la prueba (con el residente real y uno vacío para simular el negocio)
    group.innerHTML = `
        <button type="button" class="list-group-item list-group-item-action" onclick="selectResident(this, 'cliente_demo', '101A')">
            <div class="d-flex justify-content-between align-items-center">
                <div><strong>Depto 101A</strong><br><small class="text-muted">cliente_demo</small></div>
                <span class="badge-custom badge-custom-success">Activo</span>
            </div>
        </button>
        <button type="button" class="list-group-item list-group-item-action text-muted" onclick="selectResident(this, 'Vacante', '102B')">
            <div class="d-flex justify-content-between align-items-center">
                <div><strong>Depto 102B</strong><br><small class="text-italic">Sin residente asignado</small></div>
                <span class="badge-custom badge-custom-secondary">Vacante</span>
            </div>
        </button>
    `;
}

async function selectResident(element, name, unitNumber) {
    document.querySelectorAll('#residentsListGroup button').forEach(b => b.classList.remove('active'));
    if (name === 'Vacante') {
        document.getElementById('detailsStep').classList.add('d-none');
        return alert('Esta unidad no tiene historial ni hardware asociado para pruebas.');
    }
    element.classList.add('active');
    document.getElementById('detailsStep').classList.remove('d-none');

    // Cargar de forma cruzada los pagos pendientes generales y filtrar por el departamento activo
    const payDetail = document.getElementById('residentPaymentDetail');
    payDetail.innerHTML = '<small>Buscando transacciones...</small>';

    try {
        const token = getJwtToken();
        const response = await fetch(`${API_URL}/payments/pending`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const result = await response.json();

        // Buscamos si hay transacciones pendientes para esta unidad específica
        const pagoEspecifico = result.data ? result.data.find(p => p.unit_number === unitNumber) : null;

        if (pagoEspecifico) {
            
        const serverBaseUrl = API_URL.replace('/api/v1', '');
        let rutaArchivo = pagoEspecifico.receipt_file_url || '';

// Limpiamos la ruta: si ya trae un "/" al inicio, se lo quitamos para evitar el doble slash
        if (rutaArchivo.startsWith('/')) {
            rutaArchivo = rutaArchivo.substring(1);
            }

const urlComprobante = rutaArchivo ? `${serverBaseUrl}/${rutaArchivo}` : '#';
            payDetail.innerHTML = `
                <div class="p-2 mb-3 bg-light rounded border border-light-subtle">
                    <p class="mb-1 fs-6 text-secondary"><i class="bi bi-info-circle me-1"></i> Transacción reportada:</p>
                    <h5 class="mb-2 text-primary fw-bold">$${pagoEspecifico.amount_paid}</h5>
                    <div>
                        <a href="${urlComprobante}" target="_blank" class="btn btn-sm btn-link p-0 text-decoration-none">
                            <i class="bi bi-file-earmark-image me-1"></i>Ver comprobante adjunto
                        </a>
                    </div>
                </div>
                <button class="btn btn-sm btn-success w-100" onclick="approveManagerPayment(${pagoEspecifico.payment_id})">
                    <i class="bi bi-check-circle-fill me-1"></i>Aprobar Transacción
                </button>
            `;
        } else {
            payDetail.innerHTML = `
                <div class="text-center py-3 text-muted">
                    <i class="bi bi-check2-circle fs-3 text-success d-block mb-2"></i>
                    Al día. Sin pagos pendientes.
                </div>
            `;
        }
    } catch (e) { 
        payDetail.innerHTML = 'Error financiero.'; 
    }

    loadSelectedResidentSensors();
}

async function approveManagerPayment(id) {
    try {
        const token = getJwtToken();
        await fetch(`${API_URL}/payments/${id}/review`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ status: 'APPROVED', feedback: 'Verificado visualmente en demostración ejecutiva.' })
        });
        alert('Pago validado en el sistema.');
        selectBuilding(); // Refrescar vista
    } catch (e) { 
        alert('Error de conexión.'); 
    }
}

async function loadSelectedResidentSensors() {
    const list = document.getElementById('residentSensorsList');
    list.innerHTML = '<li class="list-group-item text-muted">Sondeando terminales IoT...</li>';
    try {
        const response = await fetch(`${API_URL}/iot/readings`);
        const result = await response.json();
        list.innerHTML = '';

        // Mostrar las últimas lecturas mapeadas del ESP32
        result.data.slice(0, 2).forEach(sensor => {
            let badgeClass = sensor.alert_status === 'CRITICAL' ? 'badge-custom badge-custom-danger' :
                             sensor.alert_status === 'WARNING' ? 'badge-custom badge-custom-warning' : 
                             'badge-custom badge-custom-success';
            let icon = sensor.sensor_type === 'AIR_QUALITY' ? 'Aire' : 'Agua';
            list.innerHTML += `
                <li class="list-group-item d-flex justify-content-between align-items-center">
                    <div>
                        <small class="fw-bold d-block">${icon}</small>
                        <small class="text-muted" style="font-size:0.75rem;">${sensor.location_zone}</small>
                    </div>
                    <div class="text-end">
                        <span class="${badgeClass}">${sensor.alert_status}</span>
                        <div class="mt-1"><small class="text-muted" style="font-size:0.75rem;">Valor: <strong>${sensor.reading_value}</strong></small></div>
                    </div>
                </li>
            `;
        });
    } catch (e) { 
        list.innerHTML = '<li class="list-group-item text-danger">Error de enlace IoT.</li>'; 
    }
}