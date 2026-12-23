const creator = document.getElementById('creator');
const destination = document.getElementById('longUrl');
const dateField = document.getElementById('customExpiry');
const expiration = document.getElementById('expiry');

creator.addEventListener('input', event => event.target.setCustomValidity(''));
function syncExpiration() {
  handleExpiryChange();
  dateField.disabled = expiration.value !== 'custom';
  dateField.setCustomValidity('');
}
expiration.addEventListener('change', syncExpiration);
window.addEventListener('pageshow', syncExpiration);
syncExpiration();
creator.addEventListener('invalid', event => {
  const panel = event.target.closest('details');
  if (panel) panel.open = true;
}, true);

creator.addEventListener('submit', event => {
  event.preventDefault();
  if (document.getElementById('loader').style.display === 'flex') return;
  const raw = destination.value.trim();
  try {
    const url = new URL(/^[a-z]+:\/\//i.test(raw) ? raw : 'https://' + raw);
    if (!['https:', 'http:'].includes(url.protocol) || /%20|\s/i.test(url.hostname)) {
      throw new Error();
    }
    // Preserve the original path, query and fragment for the existing handler.
    destination.value = /^https?:\/\//i.test(raw)
      ? raw.replace(/^https?/i, scheme => scheme.toLowerCase())
      : 'https://' + raw;
  } catch {
    destination.setCustomValidity('Enter a valid web address.');
    return destination.reportValidity();
  }
  if (expiration.value === 'custom' && !(new Date(dateField.value).getTime() > Date.now())) {
    dateField.setCustomValidity('Choose a future date and time.');
    return dateField.reportValidity();
  }
  shorten();
});

const resultPanel = document.getElementById('result');
new MutationObserver(() => {
  if (resultPanel.children.length) resultPanel.focus();
}).observe(resultPanel, { childList: true });
