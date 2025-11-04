document.addEventListener('DOMContentLoaded', () => {

    function sendOrderAction(url, body) {
        return new Promise((resolve, reject) => {
            const xhr = new XMLHttpRequest();
            xhr.open('POST', url, true);
            xhr.setRequestHeader('Content-Type', 'application/json');
            xhr.setRequestHeader('Accept', 'application/json');
            xhr.setRequestHeader('X-Requested-With', 'XMLHttpRequest');

            xhr.onload = function() {
                if (xhr.status >= 200 && xhr.status < 300) {
                    try {
                        const data = JSON.parse(xhr.responseText);
                        resolve(data); // Kirim data jika sukses
                    } catch (e) {
                        reject('Gagal parse JSON: ' + e.message);
                    }
                } else {
                    reject('Error Server: ' + xhr.statusText);
                }
            };

            xhr.onerror = function() {
                reject('Koneksi Error');
            };

            xhr.send(JSON.stringify(body));
        });
    }

    document.querySelectorAll('.btn-approve').forEach(button => {
        button.addEventListener('click', async (e) => { 
            const row = e.target.closest('tr');
            const orderId = e.target.dataset.id;
            
            if (!confirm(`Yakin ingin MENYETUJUI Order ID: ${orderId}?`)) return;

            try {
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
            } catch (errorMsg) {
                alert('Terjadi Error: ' + errorMsg);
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

            try {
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
            } catch (errorMsg) {
                alert('Terjadi Error: ' + errorMsg);
            }
        });
    });

    document.addEventListener('click', async (e) => {
        if (!e.target.classList.contains('btn-set-delivery')) {
            return;
        }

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

        try {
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
        } catch (errorMsg) {
            alert('Terjadi Error: ' + errorMsg);
        }
    });

});
