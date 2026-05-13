/**
 * DriveEasy — Client-Side JavaScript
 * Ch. 6: DOM manipulation, event handling, client-side validation
 * Ch. 7: Dynamic price calculator, media interactions
 * Ch. 13: Cookie read/write for theme preference
 */

'use strict';

// ============================================================
// 1. THEME TOGGLE  (Ch. 13: Cookie-based preference)
// ============================================================
(function initTheme() {
    const toggle = document.getElementById('themeToggle');
    if (!toggle) return;

    toggle.addEventListener('click', () => {
        const isDark = document.body.classList.toggle('theme-dark');
        document.body.classList.toggle('theme-light', !isDark);
        const theme = isDark ? 'dark' : 'light';
        // Write a 30-day cookie
        const expires = new Date(Date.now() + 30 * 864e5).toUTCString();
        document.cookie = `theme=${theme}; expires=${expires}; path=/; SameSite=Strict`;
        toggle.textContent = isDark ? '☀' : '☾';
    });

    // Set correct icon on page load
    const currentTheme = document.cookie.match(/theme=(\w+)/)?.[1] ?? 'light';
    toggle.textContent = currentTheme === 'dark' ? '☀' : '☾';
})();


// ============================================================
// 2. PRICE CALCULATOR  (Ch. 6-7: Dynamic DOM update)
// ============================================================
(function initPriceCalculator() {
    const pickupInput  = document.getElementById('pickup_date');
    const returnInput  = document.getElementById('return_date');
    const daysCell     = document.getElementById('rentalDays');
    const totalCell    = document.getElementById('totalCost');
    const previewDiv   = document.getElementById('pricePreview');
    const previewTotal = document.getElementById('previewTotal');

    if (!pickupInput || !returnInput) return;

    const dailyRate = window.CAR_DAILY_RATE ?? 0;

    function recalculate() {
        const pickup = new Date(pickupInput.value);
        const ret    = new Date(returnInput.value);

        if (!pickupInput.value || !returnInput.value || ret <= pickup) {
            if (daysCell)    daysCell.textContent  = '—';
            if (totalCell)   totalCell.textContent  = '—';
            if (previewDiv)  previewDiv.hidden = true;
            return;
        }

        const days  = Math.ceil((ret - pickup) / (1000 * 60 * 60 * 24));
        const total = (days * dailyRate).toFixed(2);

        if (daysCell)  daysCell.textContent  = days + (days === 1 ? ' day' : ' days');
        if (totalCell) totalCell.textContent  = '$' + total;

        if (previewDiv) {
            previewDiv.hidden = false;
            previewTotal.textContent = `$${total} for ${days} day${days === 1 ? '' : 's'}`;
        }
    }

    pickupInput.addEventListener('change', () => {
        // Ensure return date is after pickup
        if (returnInput.value && returnInput.value <= pickupInput.value) {
            const next = new Date(pickupInput.value);
            next.setDate(next.getDate() + 1);
            returnInput.min   = next.toISOString().split('T')[0];
            returnInput.value = next.toISOString().split('T')[0];
        } else {
            const next = new Date(pickupInput.value);
            next.setDate(next.getDate() + 1);
            returnInput.min = next.toISOString().split('T')[0];
        }
        recalculate();
    });

    returnInput.addEventListener('change', recalculate);
})();


// ============================================================
// 3. BOOKING FORM VALIDATION  (Ch. 6: Client-side validation)
// ============================================================
(function initBookingValidation() {
    const form = document.getElementById('bookingForm');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        let valid = true;

        const pickup = form.querySelector('#pickup_date');
        const ret    = form.querySelector('#return_date');

        clearError('pickup_error');
        clearError('return_error');

        const today = new Date(); today.setHours(0,0,0,0);

        if (!pickup.value) {
            showError('pickup_error', 'Pickup date is required.');
            pickup.classList.add('invalid');
            valid = false;
        } else if (new Date(pickup.value) < today) {
            showError('pickup_error', 'Pickup date cannot be in the past.');
            pickup.classList.add('invalid');
            valid = false;
        } else {
            pickup.classList.replace('invalid', 'valid');
        }

        if (!ret.value) {
            showError('return_error', 'Return date is required.');
            ret.classList.add('invalid');
            valid = false;
        } else if (ret.value <= pickup.value) {
            showError('return_error', 'Return date must be after pickup date.');
            ret.classList.add('invalid');
            valid = false;
        } else {
            ret.classList.replace('invalid', 'valid');
        }

        if (!valid) e.preventDefault();
    });
})();


// ============================================================
// 4. LOGIN FORM VALIDATION  (Ch. 6)
// ============================================================
(function initLoginValidation() {
    const form = document.getElementById('loginForm');
    if (!form) return;

    // Ch. 12: Email regex on client side (mirrors server regex)
    const EMAIL_RE = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;

    form.addEventListener('submit', (e) => {
        let valid = true;

        clearError('email_error');
        clearError('password_error');

        const email    = form.querySelector('#email');
        const password = form.querySelector('#password');

        if (!email.value || !EMAIL_RE.test(email.value)) {
            showError('email_error', 'Please enter a valid email address.');
            email.classList.add('invalid');
            valid = false;
        } else {
            email.classList.replace('invalid', 'valid');
        }

        if (!password.value || password.value.length < 8) {
            showError('password_error', 'Password must be at least 8 characters.');
            password.classList.add('invalid');
            valid = false;
        } else {
            password.classList.replace('invalid', 'valid');
        }

        if (!valid) e.preventDefault();
    });
})();


// ============================================================
// 5. REGISTER FORM VALIDATION + PASSWORD STRENGTH  (Ch. 6-7)
// ============================================================
(function initRegisterValidation() {
    const form = document.getElementById('registerForm');
    if (!form) return;

    const EMAIL_RE = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
    const passwordInput  = form.querySelector('#password');
    const strengthBar    = document.getElementById('strengthBar');

    // Real-time password strength meter
    if (passwordInput && strengthBar) {
        passwordInput.addEventListener('input', () => {
            const score = getPasswordStrength(passwordInput.value);
            const pct   = (score / 4) * 100;
            strengthBar.style.width = pct + '%';
            strengthBar.style.background =
                score <= 1 ? '#ef4444' :
                score === 2 ? '#f59e0b' :
                score === 3 ? '#3b82f6' : '#22c55e';
        });
    }

    form.addEventListener('submit', (e) => {
        let valid = true;

        ['name_error','email_error','password_error','confirm_error'].forEach(clearError);

        const name     = form.querySelector('#name');
        const email    = form.querySelector('#email');
        const password = form.querySelector('#password');
        const confirm  = form.querySelector('#confirm');

        if (!name.value.trim() || name.value.trim().length < 2) {
            showError('name_error', 'Full name must be at least 2 characters.');
            name.classList.add('invalid');
            valid = false;
        } else {
            name.classList.replace('invalid', 'valid');
        }

        if (!email.value || !EMAIL_RE.test(email.value)) {
            showError('email_error', 'Please enter a valid email address.');
            email.classList.add('invalid');
            valid = false;
        } else {
            email.classList.replace('invalid', 'valid');
        }

        if (!password.value || password.value.length < 8) {
            showError('password_error', 'Password must be at least 8 characters.');
            password.classList.add('invalid');
            valid = false;
        } else {
            password.classList.replace('invalid', 'valid');
        }

        if (confirm.value !== password.value) {
            showError('confirm_error', 'Passwords do not match.');
            confirm.classList.add('invalid');
            valid = false;
        } else if (confirm.value) {
            confirm.classList.replace('invalid', 'valid');
        }

        if (!valid) e.preventDefault();
    });

    /** Score 0-4: length, uppercase, number, special char */
    function getPasswordStrength(pw) {
        let score = 0;
        if (pw.length >= 8)            score++;
        if (/[A-Z]/.test(pw))          score++;
        if (/[0-9]/.test(pw))          score++;
        if (/[^A-Za-z0-9]/.test(pw))   score++;
        return score;
    }
})();


// ============================================================
// 6. TOGGLE PASSWORD VISIBILITY  (Ch. 6)
// ============================================================
function togglePasswordVisibility(fieldId, btn) {
    const field = document.getElementById(fieldId);
    if (!field) return;
    const isText = field.type === 'text';
    field.type = isText ? 'password' : 'text';
    btn.setAttribute('aria-label', isText ? 'Show password' : 'Hide password');
    btn.textContent = isText ? '👁' : '🙈';
}


// ============================================================
// 7. AUTO-DISMISS FLASH MESSAGES  (Ch. 6: setTimeout)
// ============================================================
(function autoDismissFlash() {
    document.querySelectorAll('.flash--success').forEach((el) => {
        setTimeout(() => {
            el.style.transition = 'opacity .5s';
            el.style.opacity    = '0';
            setTimeout(() => el.remove(), 500);
        }, 5000);
    });
})();


// ============================================================
// 8. RANGE SLIDER LIVE LABEL  (Ch. 6)
// ============================================================
(function initRangeLabel() {
    const slider = document.getElementById('max_rate');
    const label  = document.getElementById('rateLabel');
    if (!slider || !label) return;
    slider.addEventListener('input', () => { label.textContent = slider.value; });
})();


// ============================================================
// HELPERS
// ============================================================
function showError(id, msg) {
    const el = document.getElementById(id);
    if (el) el.textContent = msg;
}

function clearError(id) {
    const el = document.getElementById(id);
    if (el) el.textContent = '';
}
