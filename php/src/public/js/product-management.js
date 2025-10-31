document.addEventListener('DOMContentLoaded', () => {

    const deleteButtons = document.querySelectorAll('.btn-delete');

    deleteButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            
            if (!confirm('Yakin ingin menghapus produk ini?')) {
                return; 
            }

            const productId = e.target.dataset.id;
            
            const productRow = e.target.closest('tr');

            fetch('/product/delete', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ product_id: productId })
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    productRow.style.opacity = '0';
                    setTimeout(() => productRow.remove(), 300);
                    alert('Produk berhasil dihapus!');
                } else {
                    alert('Gagal menghapus: ' + data.message);
                }
            })
            .catch(error => {
                console.error('Error:', error);
                alert('Terjadi kesalahan. Cek console.');
            });
        });
    });
});