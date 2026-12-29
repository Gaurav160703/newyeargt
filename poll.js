const form = document.getElementById('poll-form')
const submitButton = document.getElementById('poll-submit')
const feedback = document.getElementById('poll-feedback')
const messageInput = document.getElementById('poll-message')
const ratingInputs = [...form.querySelectorAll('input[name="rating"]')]
const honeypot = form.elements.namedItem('website')

let selectedRating = null
let saving = false

async function readJson(response) {
  try {
    return await response.json()
  } catch {
    throw new Error('The poll API is unavailable. Start it with “npm run api” in a terminal.')
  }
}

function updateSubmitButton() {
  submitButton.textContent = saving ? 'Sending...' : 'Send My Message'
  submitButton.disabled = selectedRating === null || saving
}

ratingInputs.forEach((input) => {
  input.addEventListener('change', () => {
    selectedRating = Number(input.value)
    ratingInputs.forEach((ratingInput) => {
      ratingInput.parentElement.dataset.filled = String(Number(ratingInput.value) <= selectedRating)
    })
    updateSubmitButton()
  })
})

messageInput.addEventListener('input', () => {
  messageInput.setCustomValidity(
    messageInput.value.trim() ? '' : 'Please write a message before submitting.',
  )
})

async function loadResults() {
  try {
    const response = await fetch('/api/poll/results', { cache: 'no-store' })
    const result = await readJson(response)
    if (!response.ok) throw new Error(result.error || 'Poll results are unavailable.')

    updateSubmitButton()
  } catch {
    feedback.textContent = 'The poll API is unavailable. Start it with “npm run api” in a terminal. You can still choose a rating.'
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault()
  if (selectedRating === null || saving) return

  saving = true
  updateSubmitButton()
  ratingInputs.forEach((input) => { input.disabled = true })
  feedback.textContent = ''

  try {
    const response = await fetch('/api/poll/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        rating: selectedRating,
        message: messageInput.value.trim(),
        website: honeypot.value,
      }),
    })
    const result = await readJson(response)

    if (!response.ok) throw new Error(result.error || 'Your answer could not be saved.')

    messageInput.value = ''
    window.location.assign('/thank-you.html')
  } catch (error) {
    feedback.textContent = error instanceof TypeError
      ? 'Cannot connect to the poll API. Start it with “npm run api” in a terminal.'
      : error.message
  } finally {
    saving = false
    ratingInputs.forEach((input) => { input.disabled = false })
    updateSubmitButton()
  }
})

loadResults()
