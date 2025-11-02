// Profile.js - Buyer Profile Page Functionality

document.addEventListener('DOMContentLoaded', function() {
  // Initialize all components
  initPasswordToggles();
  initPasswordValidation();
  initPasswordStrength();
  initProfileForm();
  initPasswordForm();
});

// ============================================
// PASSWORD VISIBILITY TOGGLE
// ============================================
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

// ============================================
// PASSWORD VALIDATION
// ============================================
function initPasswordValidation() {
  const newPassword = document.getElementById('new_password');
  const checklist = document.getElementById('passwordChecklist');
  
  if (!newPassword || !checklist) return;
  
  // Password validation rules
  const rules = {
    length: (password) => password.length >= 8,
    uppercase: (password) => /[A-Z]/.test(password),
    lowercase: (password) => /[a-z]/.test(password),
    number: (password) => /[0-9]/.test(password),
    special: (password) => /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
  };
  
  newPassword.addEventListener('input', function() {
    const password = this.value;
    
    // Update checklist items
    Object.keys(rules).forEach(rule => {
      const item = checklist.querySelector(`[data-rule="${rule}"]`);
      if (rules[rule](password)) {
        item.classList.add('valid');
      } else {
        item.classList.remove('valid');
      }
    });
    
    // Check password match
    checkPasswordMatch();
  });
}

// ============================================
// PASSWORD STRENGTH INDICATOR
// ============================================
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
    
    // Length check
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    
    // Character variety checks
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) strength++;
    
    // Update UI based on strength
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

// ============================================
// PASSWORD MATCH CHECK
// ============================================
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

// Add event listener for confirm password
document.getElementById('confirm_password')?.addEventListener('input', checkPasswordMatch);

// ============================================
// VALIDATE PASSWORD REQUIREMENTS
// ============================================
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

// ============================================
// PROFILE FORM SUBMISSION
// ============================================
function initProfileForm() {
  const form = document.getElementById('profileForm');
  const saveBtn = document.getElementById('saveProfileBtn');
  
  if (!form || !saveBtn) return;
  
  form.addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Validate form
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
    
    // Show confirmation modal
    showConfirmModal(
      'Apakah Anda yakin ingin menyimpan perubahan profil?',
      () => submitProfileForm(form, saveBtn)
    );
  });
}

function submitProfileForm(form, button) {
  // Show loading state
  toggleButtonLoading(button, true);
  
  // Prepare form data
  const formData = new FormData(form);
  
  // Submit via fetch
  fetch('?page=profile&action=update', {
    method: 'POST',
    body: formData
  })
  .then(response => response.json())
  .then(data => {
    toggleButtonLoading(button, false);
    
    if (data.success) {
      showToast('Profil berhasil diperbarui!', 'success');
      
      // Update display name in header
      const headerName = document.querySelector('.profile-header-text h1');
      if (headerName) {
        headerName.textContent = document.getElementById('name').value;
      }
    } else {
      showToast(data.message || 'Gagal memperbarui profil', 'error');
    }
  })
  .catch(error => {
    toggleButtonLoading(button, false);
    showToast('Terjadi kesalahan. Silakan coba lagi.', 'error');
    console.error('Error:', error);
  });
}

// ============================================
// PASSWORD FORM SUBMISSION
// ============================================
function initPasswordForm() {
  const form = document.getElementById('passwordForm');
  const saveBtn = document.getElementById('savePasswordBtn');
  
  if (!form || !saveBtn) return;
  
  form.addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Validate form
    const oldPassword = document.getElementById('old_password').value;
    const newPassword = document.getElementById('new_password').value;
    const confirmPassword = document.getElementById('confirm_password').value;
    
    const errors = [];
    
    // Check if fields are empty
    if (!oldPassword) {
      errors.push('Password lama harus diisi');
    }
    
    if (!newPassword) {
      errors.push('Password baru harus diisi');
    }
    
    if (!confirmPassword) {
      errors.push('Konfirmasi password harus diisi');
    }
    
    // Validate new password requirements
    if (newPassword && !validatePassword(newPassword)) {
      errors.push('Password baru tidak memenuhi kriteria yang ditentukan');
    }
    
    // Check password match
    if (newPassword && confirmPassword && newPassword !== confirmPassword) {
      errors.push('Password baru dan konfirmasi password tidak cocok');
    }
    
    // Check if new password is same as old password
    if (oldPassword && newPassword && oldPassword === newPassword) {
      errors.push('Password baru harus berbeda dengan password lama');
    }
    
    if (errors.length > 0) {
      showToast(errors[0], 'error');
      return;
    }
    
    // Show confirmation modal
    showConfirmModal(
      'Apakah Anda yakin ingin mengubah password? Anda akan diminta login ulang setelah password berhasil diubah.',
      () => submitPasswordForm(form, saveBtn)
    );
  });
}

function submitPasswordForm(form, button) {
  // Show loading state
  toggleButtonLoading(button, true);
  
  // Prepare form data
  const formData = new FormData(form);
  
  // Submit via fetch
  fetch('?page=profile&action=change_password', {
    method: 'POST',
    body: formData
  })
  .then(response => response.json())
  .then(data => {
    toggleButtonLoading(button, false);
    
    if (data.success) {
      showToast('Password berhasil diubah! Anda akan diarahkan ke halaman login...', 'success');
      
      // Clear form
      form.reset();
      
      // Redirect to login after 2 seconds
      setTimeout(() => {
        window.location.href = '?page=login';
      }, 2000);
    } else {
      showToast(data.message || 'Gagal mengubah password', 'error');
    }
  })
  .catch(error => {
    toggleButtonLoading(button, false);
    showToast('Terjadi kesalahan. Silakan coba lagi.', 'error');
    console.error('Error:', error);
  });
}

// ============================================
// CONFIRMATION MODAL
// ============================================
function showConfirmModal(message, onConfirm) {
  const modal = document.getElementById('confirmModal');
  const messageEl = document.getElementById('confirmMessage');
  const confirmBtn = document.getElementById('confirmBtn');
  const cancelBtn = document.getElementById('cancelBtn');
  
  if (!modal) return;
  
  messageEl.textContent = message;
  modal.classList.add('active');
  
  // Confirm button handler
  const confirmHandler = () => {
    modal.classList.remove('active');
    onConfirm();
    cleanup();
  };
  
  // Cancel button handler
  const cancelHandler = () => {
    modal.classList.remove('active');
    cleanup();
  };
  
  // Click outside to close
  const outsideClickHandler = (e) => {
    if (e.target === modal) {
      modal.classList.remove('active');
      cleanup();
    }
  };
  
  // Cleanup function
  const cleanup = () => {
    confirmBtn.removeEventListener('click', confirmHandler);
    cancelBtn.removeEventListener('click', cancelHandler);
    modal.removeEventListener('click', outsideClickHandler);
  };
  
  confirmBtn.addEventListener('click', confirmHandler);
  cancelBtn.addEventListener('click', cancelHandler);
  modal.addEventListener('click', outsideClickHandler);
}

// ============================================
// TOAST NOTIFICATION
// ============================================
function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  const toastMessage = toast?.querySelector('.toast-message');
  
  if (!toast || !toastMessage) return;
  
  // Set message
  toastMessage.textContent = message;
  
  // Set type
  toast.className = 'toast';
  if (type === 'error') {
    toast.classList.add('error');
  }
  
  // Show toast
  setTimeout(() => {
    toast.classList.add('show');
  }, 100);
  
  // Hide toast after 4 seconds
  setTimeout(() => {
    toast.classList.remove('show');
  }, 4000);
}

// ============================================
// BUTTON LOADING STATE
// ============================================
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

// ============================================
// PREVENT FORM RESUBMISSION ON REFRESH
// ============================================
if (window.history.replaceState) {
  window.history.replaceState(null, null, window.location.href);
}
