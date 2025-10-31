document.addEventListener('DOMContentLoaded', () => {

    async function sendOrderAction(url, body) {
        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(body)
            });
            return await response.json();
        } catch (error) {
            console.error('Fetch Error:', error);
            return { success: false, message: 'Koneksi error: ' + error.message };
        }
    }

    document.querySelectorAll('.btn-approve').forEach(button => {
        button.addEventListener('click', async (e) => {
            const row = e.target.closest('tr');
            const orderId = e.target.dataset.id;
            
            if (!confirm(`Yakin ingin MENYETUJUI Order ID: ${orderId}?`)) return;

            const data = await sendOrderAction('/order/approve', { order_id: orderId });

            if (data.success) {
                alert(data.message);
                row.querySelector('.badge').textContent = 'Approved';
                row.querySelector('.badge').className = 'badge status-approved';
                row.querySelector('td:last-child').innerHTML = 
                    `<button class="btn btn-primary btn-set-delivery" data-id="${orderId}">Kirim Barang</button>`;
            } else {
                alert('Gagal: ' + data.message);
            }
        });
    });

    document.querySelectorAll('.btn-reject').forEach(button => {
        button.addEventListener('click', async (e) => {
            const row = e.target.closest('tr');
            const orderId = e.target.dataset.id;
            
            const reason = prompt(`Masukkan ALASAN penolakan untuk Order ID: ${orderId}`);
            
            if (!reason) {
                alert('Penolakan dibatalkan. Alasan wajib diisi.');
                return;
            }

            const data = await sendOrderAction('/order/reject', { order_id: orderId, reason: reason });

            if (data.success) {
                alert(data.message);
                row.querySelector('.badge').textContent = 'Rejected';
                row.querySelector('.badge').className = 'badge status-rejected';
                const reasonElement = document.createElement('small');
                reasonElement.style = 'display:block; margin-top:5px;';
                reasonElement.innerHTML = `<strong>Alasan:</strong> ${reason}`;
                row.querySelector('.badge').after(reasonElement);

                row.querySelector('td:last-child').innerHTML = '<small>Tidak ada aksi</small>';
            } else {
                alert('Gagal: ' + data.message);
            }
        });
    });

    document.addEventListener('click', async (e) => { 
        if (!e.target.classList.contains('btn-set-delivery')) {
            return;
        }

        e.preventDefault(); 
        
        const button = e.target;
        const row = button.closest('tr');
        const orderId = button.dataset.id;

        const daysStr = prompt(`Estimasi pengiriman (DALAM HARI)?\nContoh: 3`);

        if (!daysStr) {
            alert('Pengiriman dibatalkan.');
            return;
        }

        const match = daysStr.match(/\d+/);
        if (!match) {
            alert('Input tidak valid. Harap masukkan angka (misal: 3).');
            return;
        }
        
        const days = parseInt(match[0]);
        if (days <= 0) {
            alert('Input tidak valid. Angka harus lebih besar dari 0.');
            return;
        }

        const futureDate = new Date();
        futureDate.setDate(futureDate.getDate() + days);
        const deliveryTime = futureDate.toISOString().slice(0, 19).replace('T', ' ');

        const data = await sendOrderAction('/order/set-delivery', { 
            order_id: orderId,
            delivery_time: deliveryTime
        });

        if (data.success) { 
            alert(data.message);
            row.querySelector('.badge').textContent = 'On Delivery';
            row.querySelector('.badge').className = 'badge status-on_delivery';
            row.querySelector('td:last-child').innerHTML = '<small>Tidak ada aksi</small>';
        } else {
            alert('Gagal: ' + data.message);
        }
    });

});