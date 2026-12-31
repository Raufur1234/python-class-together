// Password screen. Keeps casual visitors out; it is not real security, because the site's files are public.
// It asks on every new visit (each new tab), not on a reload.
// Only a salted hash of the password is stored here. Changing HASH asks everyone for the new password.
window.unlock = begin => {
  const SALT = '28d90408e294565e9d0f88f2e01b3aa2', HASH = 'ff67390251dc7f0b023701983688ae8e333ce9c303f45e554f9291c62738e11c', ROUNDS = 600000, KEY = 'class1-unlocked';
  const root = document.documentElement, gate = document.getElementById('gate'), input = document.getElementById('pass'), msg = document.getElementById('gateMsg'), button = gate.querySelector('button');
  const open = () => { gate.remove(); root.classList.remove('locked'); begin(); };
  const bytes = h => Uint8Array.from(h.match(/../g), x => parseInt(x, 16));
  const digest = async text => {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(text), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(SALT), iterations: ROUNDS }, key, 256);
    return [...new Uint8Array(bits)].map(b => b.toString(16).padStart(2, '0')).join('');
  };
  let saved = null; try { saved = sessionStorage.getItem(KEY); } catch {}
  if (saved === HASH) return open();
  gate.hidden = false; input.focus();
  gate.addEventListener('submit', async e => {
    e.preventDefault(); if (button.disabled) return; button.disabled = true; msg.textContent = 'Checking…';
    try {
      if (await digest(input.value.trim()) === HASH) { try { sessionStorage.setItem(KEY, HASH); } catch {} return open(); }
      msg.textContent = 'That password is not right. Try again.'; input.select();
    } catch { msg.textContent = 'This browser could not check the password. Open the https link in an up-to-date browser.'; }
    button.disabled = false;
  });
};
