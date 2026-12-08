// Vérifier la valeur et afficher le message sous le champ.
export function checkField(input) {
  const hint = document.getElementById(input.id + '-error');
  if (!hint) return true;

  const name = input.name;
  const value = input.value.trim();
  let message = '';

  if (name === 'category' && value === '') message = 'Choisissez une catégorie.';
  if (name === 'exposition' && value === '') message = 'Choisissez une exposition.';

  if (name === 'name') {
    const hasLetter = /\p{L}/u.test(value);
    if (!hasLetter) message = 'Le nom commun doit contenir au moins une lettre.';
  }

  if (name === 'quantity') {
    const onlyDigits = /^\d+$/.test(value);
    const quantity = Number(value);
    if (!onlyDigits || !Number.isSafeInteger(quantity)) {
      message = 'Indiquez une quantité entière et positive ou nulle.';
    }
  }

  if (name === 'price') {
    const price = value.replace(',', '.');
    const validFormat = /^\d+(\.\d{1,2})?$/.test(price);
    const cents = Math.round(Number(price) * 100);
    if (!validFormat || !Number.isSafeInteger(cents)) {
      message = 'Indiquez un prix positif ou nul, avec deux décimales au maximum.';
    }
  }

  if (name === 'image' && value !== '') {
    const address = value.toLowerCase();
    const startsWithHttp = address.startsWith('http://') || address.startsWith('https://');
    if (!startsWithHttp) message = 'L’URL de l’image doit commencer par http:// ou https://.';
    else if (!URL.canParse(value)) message = 'Indiquez une URL d’image valide.';
  }

  hint.textContent = message;
  if (message === '') {
    input.removeAttribute('aria-invalid');
    return true;
  }

  input.setAttribute('aria-invalid', 'true');
  return false;
}

// Vérifier le formulaire avant l’enregistrement.
export function checkForm(form) {
  for (const input of form.elements) {
    checkField(input);
  }
  const firstError = form.querySelector('[aria-invalid="true"]');
  if (firstError) firstError.focus();
  return firstError === null;
}

// Effacer les messages quand on ferme le formulaire.
export function clearErrors(form) {
  for (const hint of form.querySelectorAll('.field-error')) {
    hint.textContent = '';
  }
  for (const input of form.querySelectorAll('[aria-invalid]')) {
    input.removeAttribute('aria-invalid');
  }
}
