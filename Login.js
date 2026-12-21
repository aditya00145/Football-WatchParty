(() => {
  const $ = s => document.querySelector(s);
  const frame = $('#frame');
  const nav = $('#nav');
  const tabIn = $('#tab-signin');
  const tabUp = $('#tab-signup');
  const formIn = $('#form-signin');
  const formUp = $('#form-signup');
  const success = $('#success');
  const check = $('#check');
  const forgot = $('#forgot');
  const welcomePanel = $('#welcome-panel');
  const signinMsg = $('#signin-msg');
  const signupMsg = $('#signup-msg');

  const getUsers = () => {
    try { return JSON.parse(localStorage.getItem('lg_users') || '{}'); }
    catch { return {}; }
  };
  const saveUsers = u => localStorage.setItem('lg_users', JSON.stringify(u));

  const showMode = mode => {
    signinMsg.textContent = '';
    signupMsg.textContent = '';
    const isUp = mode === 'up';
    formIn.classList.toggle('form-signin-left', isUp);
    formUp.classList.toggle('form-signup-left', isUp);
    formUp.classList.remove('form-signup-down');
    success.classList.remove('success-left');
    check.classList.remove('checked');
    nav.classList.remove('nav-up');
    frame.classList.toggle('frame-long', isUp);
    frame.classList.remove('frame-short');
    tabIn.className = isUp ? 'signin-inactive' : 'signin-active';
    tabUp.className = isUp ? 'signup-active' : 'signup-inactive';
    forgot.classList.toggle('forgot-fade', isUp);
  };

  const showWelcome = name => {
    const cleanName = String(name || 'Fan').trim().slice(0, 20) || 'Fan';
    $('#welcome').textContent = 'Welcome, ' + cleanName;
    $('#profile-initial').textContent = cleanName[0].toUpperCase();
    welcomePanel.classList.add('on');
    frame.classList.add('frame-short');
    frame.classList.remove('frame-long');
  };

  tabIn.addEventListener('click', () => showMode('in'));
  tabUp.addEventListener('click', () => showMode('up'));

  formUp.addEventListener('submit', e => {
    e.preventDefault();
    signupMsg.textContent = '';
    const name = $('#fullname').value.trim();
    const email = $('#email').value.trim().toLowerCase();
    const pw = $('#signup-password').value;
    const cpw = $('#confirmpassword').value;
    if (!name) { signupMsg.textContent = 'Please enter your full name.'; return; }
    if (!email || !email.includes('@')) { signupMsg.textContent = 'Please enter a valid email.'; return; }
    if (pw.length < 4) { signupMsg.textContent = 'Password must be at least 4 characters.'; return; }
    if (pw !== cpw) { signupMsg.textContent = 'Passwords do not match.'; return; }

    const users = getUsers();
    users[email] = { name, email, pw };
    users[name.toLowerCase()] = { name, email, pw };
    saveUsers(users);

    localStorage.setItem('lg_user', JSON.stringify({ name, email }));
    localStorage.setItem('lg_n', name);

    nav.classList.add('nav-up');
    formUp.classList.add('form-signup-down');
    success.classList.add('success-left');
    check.classList.add('checked');
    frame.classList.add('frame-short');
    frame.classList.remove('frame-long');
  });

  formIn.addEventListener('submit', e => {
    e.preventDefault();
    signinMsg.textContent = '';
    const id = $('#username').value.trim();
    const pw = $('#password').value;
    if (!id) { signinMsg.textContent = 'Please enter your username or email.'; return; }
    if (!pw) { signinMsg.textContent = 'Please enter your password.'; return; }

    const users = getUsers();
    const rec = users[id.toLowerCase()];
    if (rec && rec.pw !== pw) {
      signinMsg.textContent = 'Incorrect password for this account.';
      return;
    }

    const name = rec ? rec.name : id.split('@')[0];
    const keep = $('#checkbox').checked;
    if (keep) {
      localStorage.setItem('lg_user', JSON.stringify({ name, email: rec ? rec.email : '' }));
      localStorage.setItem('lg_n', name);
    } else {
      sessionStorage.setItem('lg_user', JSON.stringify({ name, email: rec ? rec.email : '' }));
      localStorage.setItem('lg_n', name);
    }

    showWelcome(name);
  });

  $('#btn-goback').addEventListener('click', () => {
    localStorage.removeItem('lg_user');
    sessionStorage.removeItem('lg_user');
    welcomePanel.classList.remove('on');
    showMode('in');
  });

  $('#forgot-link').addEventListener('click', e => {
    e.preventDefault();
    signinMsg.style.color = '#e5b93c';
    signinMsg.textContent = 'Accounts are stored locally in your browser — just sign up again with the same email to reset.';
  });

  $('#refresh').addEventListener('click', () => {
    welcomePanel.classList.remove('on');
    formIn.reset();
    formUp.reset();
    showMode('in');
  });

  // Restore signed-in session if already logged in
  try {
    const saved = JSON.parse(localStorage.getItem('lg_user') || sessionStorage.getItem('lg_user') || 'null');
    if (saved && saved.name) showWelcome(saved.name);
  } catch {}
})();
