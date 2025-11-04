document.addEventListener('DOMContentLoaded', () => {
    const deleteButtons = document.querySelectorAll('.btn-delete');

    deleteButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            
            if (!confirm('Yakin ingin menghapus produk ini?')) {
                return;
            }

            const productId = e.target.dataset.id;
            const productRow = e.target.closest('tr');

            const xhr = new XMLHttpRequest();
            xhr.open('POST', '/product/delete', true);
            
            xhr.setRequestHeader('Content-Type', 'application/json');
            xhr.setRequestHeader('Accept', 'application/json');
            xhr.setRequestHeader('X-Requested-With', 'XMLHttpRequest');

            xhr.onload = function() {
                if (xhr.status >= 200 && xhr.status < 300) {
                    try {
                        const data = JSON.parse(xhr.responseText);
                        if (data.success) {
                            productRow.style.opacity = '0';
                            setTimeout(() => productRow.remove(), 300);
                            alert('Produk berhasil dihapus!');
                        } else {
                            alert('Gagal menghapus: ' + data.message);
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

            xhr.send(JSON.stringify({ product_id: productId }));
        });
    });
});