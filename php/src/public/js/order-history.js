document.addEventListener('DOMContentLoaded', () => {

    document.addEventListener('click', async (e) => {
        if (!e.target.classList.contains('btn-confirm-received')) {
            return;
        }

        const button = e.target;
        const orderCard = button.closest('.order-card');
        const orderId = button.dataset.id;
        
        if (!confirm(`Anda yakin sudah menerima pesanan untuk Order ID: #${orderId}?`)) {
            return;
        }

        try {
            const response = await fetch('/order/confirm-received', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ order_id: orderId })
            });

            const data = await response.json();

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
        } catch (error) {
            console.error('Fetch Error:', error);
            alert('Terjadi kesalahan koneksi.');
        }
    });
});