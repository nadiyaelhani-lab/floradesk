// Chaque champ a sa règle. Un message vide veut dire « correct ».
function getMessage(name, value) {
  switch (name) {
    case 'category':
      if (value === '') return 'Choisissez une catégorie.'
      break

    case 'exposition':
      if (value === '') return 'Choisissez une exposition.'
      break

    case 'name':
      // Le nom doit contenir une lettre, par exemple A, é ou م.
      if (/\p{L}/u.test(value)) return ''
      return 'Le nom doit contenir au moins une lettre.'

    case 'quantity':
      return quantityMessage(value)

    case 'price':
      return priceMessage(value)
  }
  return ''
}

function quantityMessage(value) {
  const error = 'Écrivez un nombre entier, par exemple 0 ou 12.'
  if (value === '') return error

  for (const character of value) {
    if (!'0123456789'.includes(character)) return error
  }

  return ''
}

function priceMessage(value) {
  const price = value.replace(',', '.')
  // Un prix peut s'écrire 12, 12.5 ou 12.50.
  const validPrice = /^[0-9]+(\.[0-9]{1,2})?$/.test(price)
  if (!validPrice) return 'Écrivez un prix comme 12 ou 12,50.'
return ''
  
}

// Vérifier la valeur et afficher le message sous le champ.
export function checkField(input) {
  const hint = document.getElementById(input.id + '-error')
  if (!hint) return true

  const message = getMessage(input.name, input.value.trim())
  hint.textContent = message
  if (message === '') {
    input.removeAttribute('aria-invalid')
    return true
  }

  input.setAttribute('aria-invalid', 'true')
  return false
}

// Vérifier le formulaire avant l’enregistrement.
export function checkForm(form) {
  for (const input of form.elements) {
    checkField(input)
  }
  const firstError = form.querySelector('[aria-invalid="true"]')
  if (firstError) {
    firstError.focus()
    return false
  }

  // inventory.js utilise Number() : convertir 12,50 en 12.50 avant la lecture.
  const price = form.elements.price
  price.value = price.value.replace(',', '.')
  return true
}

// Effacer les messages quand on ferme le formulaire.
export function clearErrors(form) {
  for (const hint of form.querySelectorAll('.field-error')) {
    hint.textContent = ''
  }
  for (const input of form.querySelectorAll('[aria-invalid]')) {
    input.removeAttribute('aria-invalid')
  }
}
