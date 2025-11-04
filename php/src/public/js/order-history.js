document.addEventListener('DOMContentLoaded', () => {

    document.addEventListener('click', (e) => {
        if (!e.target.classList.contains('btn-confirm-received')) {
            return;
        }

        const button = e.target;
        const orderCard = button.closest('.order-card');
        const orderId = button.dataset.id;
        
        if (!confirm(`Anda yakin sudah menerima pesanan untuk Order ID: #${orderId}?`)) {
            return;
        }

        const xhr = new XMLHttpRequest();
        xhr.open('POST', '/order/confirm-received', true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        xhr.setRequestHeader('Accept', 'application/json');
        xhr.setRequestHeader('X-Requested-With', 'XMLHttpRequest');

        xhr.onload = function() {
            if (xhr.status >= 200 && xhr.status < 300) {
                try {
                    const data = JSON.parse(xhr.responseText);
                    if (data.success) {
                        alert(data.message);
                        const badge = orderCard.querySelector('.badge');
                        if (badge) {
                            badge.textContent = 'Received';
                            badge.className = 'badge status-received';
                        }
                        button.remove();
                    } else {
                        alert('Gagal: ' + data.message);
                    }
                } catch (e) {
                    alert('Gagal memproses balasan server: ' + e.message);
                }
            } else {
                alert('Terjadi error server: ' + xhr.statusText);
            }
        };
        
        xhr.onerror = function() {
            alert('Terjadi kesalahan koneksi.');
        };

        xhr.send(JSON.stringify({ order_id: orderId }));
    });
});
