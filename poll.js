const form = document.getElementById('poll-form')
const submitButton = document.getElementById('poll-submit')
const feedback = document.getElementById('poll-feedback')
const ratingInputs = [...form.querySelectorAll('input[name="rating"]')]
const honeypot = form.elements.namedItem('website')

let selectedRating = null
let saving = false

async function readJson(response) {
  try {
    return await response.json()
  } catch {
    throw new Error('The poll API returned an invalid response. Check the deployed API function.')
  }
}

function getUnavailableMessage() {
  const isLocal = ['localhost', '127.0.0.1'].includes(window.location.hostname)
  return isLocal
    ? 'Cannot connect to the poll API. Start it with “npm run api” in a terminal.'
    : 'Cannot connect to the deployed poll API. Check the Vercel function logs.'
}

function updateSubmitButton() {
  submitButton.textContent = saving ? 'Submitting...' : 'Submit My Rating'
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

async function loadResults() {
  try {
    const response = await fetch('/api/poll/results', { cache: 'no-store' })
    const result = await readJson(response)
    if (!response.ok) throw new Error(result.error || 'Poll results are unavailable.')

    updateSubmitButton()
  } catch (error) {
    feedback.textContent = error instanceof TypeError
      ? `${getUnavailableMessage()} You can still choose a rating.`
      : `${error.message} You can still choose a rating.`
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
        website: honeypot.value,
      }),
    })
    const result = await readJson(response)

    if (!response.ok) throw new Error(result.error || 'Your rating could not be saved.')

    window.location.assign('/thank-you.html')
  } catch (error) {
    feedback.textContent = error instanceof TypeError
      ? getUnavailableMessage()
      : error.message
  } finally {
    saving = false
    ratingInputs.forEach((input) => { input.disabled = false })
    updateSubmitButton()
  }
})

loadResults()
