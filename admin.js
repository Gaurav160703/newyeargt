import './admin.css'

const loginPanel = document.getElementById('login-panel')
const loginForm = document.getElementById('login-form')
const passwordInput = document.getElementById('admin-password')
const dashboard = document.getElementById('dashboard')
const status = document.getElementById('admin-status')
const responseCount = document.getElementById('response-count')
const responseRows = document.getElementById('response-rows')
const refreshButton = document.getElementById('refresh-button')
const logoutButton = document.getElementById('logout-button')
const loadMoreButton = document.getElementById('load-more-button')

let nextCursor = null
let loadedCount = 0

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    credentials: 'same-origin',
    cache: 'no-store',
    ...options,
  })

  let result
  try {
    result = await response.json()
  } catch {
    throw new Error(`The admin API returned an invalid response (HTTP ${response.status}).`)
  }

  if (!response.ok) {
    const error = new Error(result.error || 'The request could not be completed.')
    error.status = response.status
    throw error
  }

  return result
}

function showLogin() {
  loginPanel.hidden = false
  dashboard.hidden = true
  passwordInput.focus()
}

function showDashboard() {
  loginPanel.hidden = true
  dashboard.hidden = false
}

function appendResponse(row) {
  const tableRow = document.createElement('tr')
  const values = [
    row.responseId,
    row.isLegacyOption ? row.rating : `${row.rating} / 5`,
    row.message,
    new Date(row.submittedAt).toLocaleString(),
  ]

  values.forEach((value) => {
    const cell = document.createElement('td')
    cell.textContent = value
    tableRow.append(cell)
  })

  responseRows.append(tableRow)
}

async function loadResponses({ append = false } = {}) {
  status.textContent = 'Loading responses...'
  loadMoreButton.disabled = true

  try {
    const query = append && nextCursor ? `?cursor=${encodeURIComponent(nextCursor)}` : ''
    const result = await requestJson(`/api/admin/responses${query}`)
    if (!append) {
      responseRows.replaceChildren()
      loadedCount = 0
    }

    result.responses.forEach(appendResponse)
    loadedCount += result.responses.length
    nextCursor = result.nextCursor
    responseCount.textContent = `${loadedCount} response${loadedCount === 1 ? '' : 's'} loaded`
    status.textContent = result.responses.length === 0 && !append
      ? 'No poll responses have been submitted yet.'
      : ''
    loadMoreButton.hidden = !nextCursor
    showDashboard()
  } catch (error) {
    if (error.status === 401) {
      showLogin()
      status.textContent = ''
      return
    }

    status.textContent = error.message
  } finally {
    loadMoreButton.disabled = false
  }
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault()
  status.textContent = 'Signing in...'
  const button = loginForm.querySelector('button')
  button.disabled = true

  try {
    await requestJson('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: passwordInput.value }),
    })
    passwordInput.value = ''
    await loadResponses()
  } catch (error) {
    status.textContent = error.message
  } finally {
    button.disabled = false
  }
})

refreshButton.addEventListener('click', () => loadResponses())
loadMoreButton.addEventListener('click', () => loadResponses({ append: true }))

logoutButton.addEventListener('click', async () => {
  try {
    await requestJson('/api/admin/logout', { method: 'POST' })
  } catch (error) {
    status.textContent = error.message
  } finally {
    responseRows.replaceChildren()
    showLogin()
  }
})

loadResponses()
