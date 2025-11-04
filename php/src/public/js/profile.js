document.addEventListener('DOMContentLoaded', function() {
    initPasswordToggles();
    initPasswordValidation();
    initPasswordStrength();
    initProfileForm();
    initPasswordForm();
});

function initPasswordToggles() {
    const toggleButtons = document.querySelectorAll('.password-toggle');
    
    toggleButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('data-target');
            const input = document.getElementById(targetId);
            const eyeOpen = this.querySelector('.eye-open');
            const eyeClosed = this.querySelector('.eye-closed');
            
            if (input.type === 'password') {
                input.type = 'text';
                eyeOpen.style.display = 'none';
                eyeClosed.style.display = 'block';
            } else {
                input.type = 'password';
                eyeOpen.style.display = 'block';
                eyeClosed.style.display = 'none';
            }
        });
    });
}

function initPasswordValidation() {
    const newPassword = document.getElementById('new_password');
    const checklist = document.getElementById('passwordChecklist');
    
    if (!newPassword || !checklist) return;
    
    const rules = {
        length: (password) => password.length >= 8,
        uppercase: (password) => /[A-Z]/.test(password),
        lowercase: (password) => /[a-z]/.test(password),
        number: (password) => /[0-9]/.test(password),
        special: (password) => /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
    };
    
    newPassword.addEventListener('input', function() {
        const password = this.value;
        
        Object.keys(rules).forEach(rule => {
            const item = checklist.querySelector(`[data-rule="${rule}"]`);
            if (rules[rule](password)) {
                item.classList.add('valid');
            } else {
                item.classList.remove('valid');
            }
        });
        
        checkPasswordMatch();
    });
}

function initPasswordStrength() {
    const newPassword = document.getElementById('new_password');
    const strengthContainer = document.getElementById('passwordStrength');
    const strengthBar = strengthContainer?.querySelector('.strength-bar-fill');
    const strengthText = strengthContainer?.querySelector('.strength-text');
    
    if (!newPassword || !strengthContainer) return;
    
    newPassword.addEventListener('input', function() {
        const password = this.value;
        
        if (password.length === 0) {
            strengthContainer.style.display = 'none';
            return;
        }
        
        strengthContainer.style.display = 'block';
        
        let strength = 0;
        
        if (password.length >= 8) strength++;
        if (password.length >= 12) strength++;
        
        if (/[a-z]/.test(password)) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) strength++;
        
        strengthBar.className = 'strength-bar-fill';
        strengthText.className = 'strength-text';
        
        if (strength <= 2) {
            strengthBar.classList.add('weak');
            strengthText.classList.add('weak');
            strengthText.textContent = 'Password Lemah';
        } else if (strength <= 4) {
            strengthBar.classList.add('medium');
            strengthText.classList.add('medium');
            strengthText.textContent = 'Password Sedang';
        } else {
            strengthBar.classList.add('strong');
            strengthText.classList.add('strong');
            strengthText.textContent = 'Password Kuat';
        }
    });
}

function checkPasswordMatch() {
    const newPassword = document.getElementById('new_password');
    const confirmPassword = document.getElementById('confirm_password');
    const matchIndicator = document.getElementById('passwordMatch');
    
    if (!newPassword || !confirmPassword || !matchIndicator) return;
    
    const newPass = newPassword.value;
    const confirmPass = confirmPassword.value;
    
    if (confirmPass.length === 0) {
        matchIndicator.textContent = '';
        matchIndicator.className = 'form-hint';
        return;
    }
    
    if (newPass === confirmPass) {
        matchIndicator.textContent = '✓ Password cocok';
        matchIndicator.className = 'form-hint match';
    } else {
        matchIndicator.textContent = '✗ Password tidak cocok';
        matchIndicator.className = 'form-hint mismatch';
    }
}

document.getElementById('confirm_password')?.addEventListener('input', checkPasswordMatch);

function validatePassword(password) {
    const rules = {
        length: password.length >= 8,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /[0-9]/.test(password),
        special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
    };
    
    return Object.values(rules).every(rule => rule);
}

function initProfileForm() {
    const form = document.getElementById('profileForm');
    const saveBtn = document.getElementById('saveProfileBtn');
    
    if (!form || !saveBtn) return;
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('name').value.trim();
        const address = document.getElementById('address').value.trim();
        
        const errors = [];
        
        if (name.length < 3) {
            errors.push('Nama minimal 3 karakter');
        }
        
        if (address.length < 5) {
            errors.push('Alamat minimal 5 karakter');
        }
        
        if (errors.length > 0) {
            showToast(errors.join('. '), 'error');
            return;
        }
        
        showConfirmModal(
            'Apakah Anda yakin ingin menyimpan perubahan profil?',
            () => submitProfileForm(form, saveBtn)
        );
    });
}

function submitProfileForm(form, button) {
    toggleButtonLoading(button, true);
    
    const formData = new FormData(form);
    const xhr = new XMLHttpRequest();
    
    xhr.open('POST', '?page=profile&action=update', true);
    
    xhr.onload = function() {
        toggleButtonLoading(button, false);
        
        if (xhr.status >= 200 && xhr.status < 300) {
            let data;
            try {
                data = JSON.parse(xhr.responseText);
            } catch (error) {
                console.error('JSON parse error:', error);
                showToast('Terjadi kesalahan. Silakan coba lagi.', 'error');
                return;
            }
            
            if (data.success) {
                showToast('Profil berhasil diperbarui!', 'success');
                
                const headerName = document.querySelector('.profile-header-text h1');
                if (headerName) {
                    headerName.textContent = document.getElementById('name').value;
                }
            } else {
                showToast(data.message || 'Gagal memperbarui profil', 'error');
            }
        } else {
            showToast('Terjadi kesalahan. Silakan coba lagi.', 'error');
            console.error('Request error:', xhr.status, xhr.statusText);
        }
    };
    
    xhr.onerror = function() {
        toggleButtonLoading(button, false);
        showToast('Terjadi kesalahan. Silakan coba lagi.', 'error');
        console.error('Network error');
    };
    
    xhr.send(formData);
}

function initPasswordForm() {
    const form = document.getElementById('passwordForm');
    const saveBtn = document.getElementById('savePasswordBtn');
    
    if (!form || !saveBtn) return;
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const oldPassword = document.getElementById('old_password').value;
        const newPassword = document.getElementById('new_password').value;
        const confirmPassword = document.getElementById('confirm_password').value;
        
        const errors = [];
        
        if (!oldPassword) {
            errors.push('Password lama harus diisi');
        }
        
        if (!newPassword) {
            errors.push('Password baru harus diisi');
        }
        
        if (!confirmPassword) {
            errors.push('Konfirmasi password harus diisi');
        }
        
        if (newPassword && !validatePassword(newPassword)) {
            errors.push('Password baru tidak memenuhi kriteria yang ditentukan');
        }
        
        if (newPassword && confirmPassword && newPassword !== confirmPassword) {
            errors.push('Password baru dan konfirmasi password tidak cocok');
        }
        
        if (oldPassword && newPassword && oldPassword === newPassword) {
            errors.push('Password baru harus berbeda dengan password lama');
        }
        
        if (errors.length > 0) {
            showToast(errors[0], 'error');
            return;
        }
        
        showConfirmModal(
            'Apakah Anda yakin ingin mengubah password? Anda akan diminta login ulang setelah password berhasil diubah.',
            () => submitPasswordForm(form, saveBtn)
        );
    });
}

function submitPasswordForm(form, button) {
    toggleButtonLoading(button, true);
    
    const formData = new FormData(form);
    const xhr = new XMLHttpRequest();
    
    xhr.open('POST', '?page=profile&action=change_password', true);
    
    xhr.onload = function() {
        toggleButtonLoading(button, false);
        
        if (xhr.status >= 200 && xhr.status < 300) {
            let data;
            try {
                data = JSON.parse(xhr.responseText);
            } catch (error) {
                console.error('JSON parse error:', error);
                showToast('Terjadi kesalahan. Silakan coba lagi.', 'error');
                return;
            }
            
            if (data.success) {
                showToast('Password berhasil diubah! Anda akan diarahkan ke halaman login...', 'success');
                
                form.reset();
                
                setTimeout(() => {
                    window.location.href = '?page=login';
                }, 2000);
            } else {
                showToast(data.message || 'Gagal mengubah password', 'error');
            }
        } else {
            showToast('Terjadi kesalahan. Silakan coba lagi.', 'error');
            console.error('Request error:', xhr.status, xhr.statusText);
        }
    };
    
    xhr.onerror = function() {
        toggleButtonLoading(button, false);
        showToast('Terjadi kesalahan. Silakan coba lagi.', 'error');
        console.error('Network error');
    };
    
    xhr.send(formData);
}

function showConfirmModal(message, onConfirm) {
    const modal = document.getElementById('confirmModal');
    const messageEl = document.getElementById('confirmMessage');
    const confirmBtn = document.getElementById('confirmBtn');
    const cancelBtn = document.getElementById('cancelBtn');
    
    if (!modal) return;
    
    messageEl.textContent = message;
    modal.classList.add('active');
    
    const confirmHandler = () => {
        modal.classList.remove('active');
        onConfirm();
        cleanup();
    };
    
    const cancelHandler = () => {
        modal.classList.remove('active');
        cleanup();
    };
    
    const outsideClickHandler = (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
            cleanup();
        }
    };
    
    const cleanup = () => {
        confirmBtn.removeEventListener('click', confirmHandler);
        cancelBtn.removeEventListener('click', cancelHandler);
        modal.removeEventListener('click', outsideClickHandler);
    };
    
    confirmBtn.addEventListener('click', confirmHandler);
    cancelBtn.addEventListener('click', cancelHandler);
    modal.addEventListener('click', outsideClickHandler);
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = toast?.querySelector('.toast-message');
    
    if (!toast || !toastMessage) return;
    
    toastMessage.textContent = message;
    
    toast.className = 'toast';
    if (type === 'error') {
        toast.classList.add('error');
    }
    
    setTimeout(() => {
        toast.classList.add('show');
    }, 100);
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 4000);
}

function toggleButtonLoading(button, isLoading) {
    const btnText = button.querySelector('.btn-text');
    const btnLoader = button.querySelector('.btn-loader');
    
    if (isLoading) {
        button.disabled = true;
        btnText.style.display = 'none';
        btnLoader.style.display = 'flex';
    } else {
        button.disabled = false;
        btnText.style.display = 'block';
        btnLoader.style.display = 'none';
    }
}

if (window.history.replaceState) {
    window.history.replaceState(null, null, window.location.href);
}
