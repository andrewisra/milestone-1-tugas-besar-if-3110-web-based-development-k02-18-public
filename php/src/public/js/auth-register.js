const form = document.getElementById('registerForm');
const step1 = document.getElementById('step1');
const step2 = document.getElementById('step2');
const nextBtn = document.getElementById('nextBtn');
const progressBar = document.getElementById('progressBar');
const roleInputs = document.querySelectorAll('input[name="role"]');
const passwordInput = document.getElementById('password');
const confirmPasswordInput = document.getElementById('password_confirm');
const passwordChecklist = document.getElementById('passwordChecklist');
const passwordMatchEl = document.getElementById('passwordMatch');
    
let currentStep = 1;
let selectedRole = 'buyer';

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

const passwordRules = {
    length: (password) => password.length >= 8,
    uppercase: (password) => /[A-Z]/.test(password),
    lowercase: (password) => /[a-z]/.test(password),
    number: (password) => /[0-9]/.test(password),
    special: (password) => /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
};

function validatePassword(password) {
    return Object.values(passwordRules).every(rule => rule(password));
}

function updatePasswordChecklist() {
    const password = passwordInput.value;
    
    Object.keys(passwordRules).forEach(rule => {
        const item = passwordChecklist.querySelector(`[data-rule="${rule}"]`);
        if (passwordRules[rule](password)) {
            item.classList.add('valid');
        } else {
            item.classList.remove('valid');
        }
    });
}

function checkPasswordMatch() {
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;
    
    if (confirmPassword.length === 0) {
        passwordMatchEl.textContent = '';
        passwordMatchEl.className = 'form-hint';
        return;
    }
    
    if (password === confirmPassword) {
        passwordMatchEl.textContent = '✓ Password cocok';
        passwordMatchEl.className = 'form-hint match';
    } else {
        passwordMatchEl.textContent = '✗ Password tidak cocok';
        passwordMatchEl.className = 'form-hint mismatch';
    }
}

passwordInput.addEventListener('input', function() {
    updatePasswordChecklist();
    checkPasswordMatch();
});

confirmPasswordInput.addEventListener('input', checkPasswordMatch);

roleInputs.forEach(input => {
    input.addEventListener('change', (e) => {
        selectedRole = e.target.value;
    });
});

nextBtn.addEventListener('click', () => {
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const passwordConfirm = document.getElementById('password_confirm').value;
    const address = document.getElementById('address').value.trim();

    if (!name || !email || !password || !passwordConfirm || !address) {
        alert('Mohon lengkapi semua field yang diperlukan');
        return;
    }
    if (!validatePassword(password)) {
        alert('Password tidak memenuhi kriteria yang ditentukan. Pastikan password minimal 8 karakter dan mengandung huruf besar, huruf kecil, angka, dan simbol.');
        return;
    }

    if (password !== passwordConfirm) {
        alert('Konfirmasi kata sandi tidak sama');
        return;
    }

    if (selectedRole === 'buyer') {
        form.submit();
        return;
    }

    step1.classList.remove('active');
    step2.classList.add('active');
    progressBar.children[1].classList.add('active');
    currentStep = 2;

    document.getElementById('store_name').required = true;
    document.getElementById('store_description').required = true;

    window.scrollTo({ top: 0, behavior: 'smooth' });
});

form.addEventListener('submit', (e) => {
    if (selectedRole === 'seller' && currentStep === 2) {
        const storeName = document.getElementById('store_name').value.trim();
        const storeDesc = document.getElementById('store_description').value.trim();

        if (!storeName || storeName.length < 3) {
            e.preventDefault();
            alert('Nama toko minimal 3 karakter');
            return;
        }

        if (!storeDesc) {
            e.preventDefault();
            alert('Deskripsi toko tidak boleh kosong');
            return;
        }
    }
    
    if (selectedRole === 'buyer') {
        const password = passwordInput.value;
        
        if (!validatePassword(password)) {
            e.preventDefault();
            alert('Password tidak memenuhi kriteria yang ditentukan');
            return;
        }
        
        if (password !== confirmPasswordInput.value) {
            e.preventDefault();
            alert('Konfirmasi password tidak cocok');
            return;
        }
    }
});

initPasswordToggles();
