(() => {
    const init = () => {
        const deleteButtons = document.querySelectorAll('.btn-delete');
        const auctionModal = document.getElementById('auction-modal');
        const auctionForm = document.getElementById('auction-form');
        const auctionCancel = document.getElementById('auction-cancel');
        const auctionProductName = document.getElementById('auction-product-name');
        const auctionProductId = document.getElementById('auction-product-id');
        const auctionStart = document.getElementById('auction-start');
        const auctionQty = document.getElementById('auction-quantity');
        const auctionStartPrice = document.getElementById('auction-starting-price');
        const auctionMinInc = document.getElementById('auction-min-increment');
        const auctionError = document.getElementById('auction-error');
        const auctionSubmit = document.getElementById('auction-submit');

        console.log('Product Management JS loaded');
        console.log('Auction modal element:', auctionModal);

        const hasAuctionUI = !!document.querySelector('.btn-auction') || !!auctionModal;
        if (!hasAuctionUI) {
            return; // Nothing to wire up on pages without auction buttons/modal
        }
        const auctionButtons = document.querySelectorAll('.btn-auction');

        deleteButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                console.log('Delete button clicked', e.target);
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

        function openAuctionModal(button) {
            if (!auctionModal || !auctionProductName || !auctionProductId || !auctionQty || !auctionStartPrice || !auctionMinInc || !auctionStart) {
                console.warn('Auction modal elements not found, cannot open modal');
                return;
            }

            console.log('openAuctionModal called', button);
            console.log('Modal element before remove hidden:', auctionModal);
            
            const name = button.dataset.name || 'Produk';
            const price = Number(button.dataset.price) || 0;
            const stock = Number(button.dataset.stock) || 1;

            auctionProductName.textContent = name;
            auctionProductId.value = button.dataset.id;
            auctionQty.value = stock > 0 ? 1 : 0;
            auctionQty.max = stock;
            auctionQty.min = 1;
            auctionStartPrice.value = price || '';
            auctionStartPrice.min = 0;
            auctionMinInc.value = 1000;
            auctionMinInc.min = 1;
            auctionError.style.display = 'none';
            auctionError.textContent = '';

            const now = new Date();
            const isoLocal = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
                .toISOString()
                .slice(0, 16);
            auctionStart.value = isoLocal;

            console.log('Removing hidden class from modal');
            auctionModal.classList.remove('hidden');
            auctionModal.style.display = 'flex'; // hard set in case CSS cascade keeps it hidden
            console.log('Modal classes after remove:', auctionModal.className);
        }

        auctionButtons.forEach((btn) => {
            btn.addEventListener('click', () => openAuctionModal(btn));
        });

        document.addEventListener('click', (event) => {
            const btn = event.target.closest('.btn-auction');
            if (!btn) return;
            openAuctionModal(btn);
        });

        const closeAuctionModal = () => {
            if (!auctionModal) return;
            auctionModal.classList.add('hidden');
            auctionModal.style.display = 'none';
        };

        auctionCancel?.addEventListener('click', closeAuctionModal);

        auctionModal?.addEventListener('click', (event) => {
            if (event.target === auctionModal) {
                closeAuctionModal();
            }
        });

        if (auctionForm && auctionForm.dataset.boundSubmit) {
            return;
        }
        if (auctionForm) {
            auctionForm.dataset.boundSubmit = 'true';
        }

        auctionForm?.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!auctionSubmit) return;
            auctionSubmit.disabled = true;
            auctionSubmit.textContent = 'Memproses...';
            if (auctionError) {
                auctionError.style.display = 'none';
            }

            const payload = {
                productId: Number(auctionProductId.value),
                quantity: Number(auctionQty.value),
                startingPrice: Number(auctionStartPrice.value),
                minIncrement: Number(auctionMinInc.value),
                startTime: auctionStart.value ? new Date(auctionStart.value).toISOString() : new Date().toISOString(),
            };

            try {
                const res = await fetch('/api/auction', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json',
                    },
                    credentials: 'include',
                    body: JSON.stringify(payload),
                });

                const data = await res.json().catch(() => ({}));

                if (!res.ok) {
                    throw new Error(data.message || 'Gagal membuat lelang');
                }

                alert('Lelang berhasil dibuat!');
                window.location.href = '/auctions/';
            } catch (err) {
                auctionError.textContent = err.message || 'Gagal membuat lelang';
                auctionError.style.display = 'block';
            } finally {
                auctionSubmit.disabled = false;
                auctionSubmit.textContent = 'Buat Lelang';
            }
        });
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
