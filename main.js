(() => {
  const copyBtn = document.getElementById('copy-email-btn');
  const openLink = document.getElementById('open-email-link');
  const displayEl = document.getElementById('email-display');
  const statusEl = document.getElementById('copy-status');

  // Assemble address only in JS so no raw mailto sits in the HTML.
  const parts = ['good.approximations', 'gmail.com'];
  const address = parts.join('@');

  if (displayEl) {
    displayEl.textContent = address;
  }

  if (openLink) {
    openLink.href = `mailto:${address}`;
    openLink.hidden = false;
  }

  if (!copyBtn) return;

  // Reveal the button only when JS is active.
  copyBtn.hidden = false;
  let resetTimer = null;

  const announce = (msg) => {
    if (!statusEl) return;
    statusEl.textContent = '';
    window.requestAnimationFrame(() => {
      statusEl.textContent = msg;
    });
  };

  const scheduleReset = () => {
    if (resetTimer) window.clearTimeout(resetTimer);
    resetTimer = window.setTimeout(() => {
      copyBtn.textContent = 'Copy email';
      copyBtn.classList.remove('is-copied');
      resetTimer = null;
    }, 2200);
  };

  const fallbackCopy = (text) => {
    const active = document.activeElement;
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '0';
    textarea.style.fontSize = '16px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(textarea);
    if (active instanceof HTMLElement) {
      active.focus({ preventScroll: true });
    }
    return ok;
  };

  copyBtn.addEventListener('click', async () => {
    let copied = false;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(address);
        copied = true;
      } catch {
        copied = fallbackCopy(address);
      }
    } else {
      copied = fallbackCopy(address);
    }

    if (copied) {
      copyBtn.textContent = 'Copied';
      copyBtn.classList.add('is-copied');
      announce('Email address copied to clipboard.');
      scheduleReset();
    } else if (displayEl) {
      // Last-resort fallback: reveal the usable address and select it.
      displayEl.textContent = address;
      const range = document.createRange();
      range.selectNodeContents(displayEl);
      const selection = window.getSelection();
      if (selection) {
        selection.removeAllRanges();
        selection.addRange(range);
      }
      copyBtn.textContent = 'Press Ctrl/Cmd+C';
      announce('Email address revealed and selected.');
      scheduleReset();
    }
  });
})();
