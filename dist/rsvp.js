const form = document.querySelector('#rsvp-form');
const status = document.querySelector('#rsvp-status');
const draftKey = 'nana-weekender-rsvp';
try {
  const draft = JSON.parse(localStorage.getItem(draftKey));
  if (draft && typeof draft === 'object') {
    for (const key of ['name', 'email', 'guests']) {
      if (typeof draft[key] === 'string') form.elements.namedItem(key).value = draft[key];
    }
    if (!form.elements.namedItem('guests').value) form.elements.namedItem('guests').value = '1';
    for (const option of form.querySelectorAll('[name=interest]')) {
      option.checked = Array.isArray(draft.interests) && draft.interests.includes(option.value);
    }
    status.textContent = 'Your saved draft is loaded.';
  }
} catch {
  // The form remains usable when storage is disabled or a saved draft is unreadable.
}
form.addEventListener('submit', event => {
  event.preventDefault();
  const values = new FormData(form);
  const draft = {
    name: values.get('name').trim(),
    email: values.get('email').trim(),
    guests: values.get('guests'),
    interests: values.getAll('interest'),
  };
  if (!draft.name) {
    status.textContent = 'Please enter your name.';
    form.elements.namedItem('name').focus();
    return;
  }
  try {
    localStorage.setItem(draftKey, JSON.stringify(draft));
    status.textContent = 'Draft saved on this device.';
  } catch {
    status.textContent = 'This browser blocked local storage. Your draft could not be saved.';
  }
});
