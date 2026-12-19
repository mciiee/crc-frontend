import './style.css'

const form = document.querySelector<HTMLFormElement>('form')!
const submit = document.querySelector<HTMLInputElement>('#course-submit')!
const fileInput = document.querySelector<HTMLInputElement>('#courses-json-file')!
const fileLabel = document.querySelector<HTMLLabelElement>('label[for="courses-json-file"]')!

const resultsDiv = document.querySelector<HTMLDivElement>('#results-div')!
const resultsCourse = document.querySelector<HTMLElement>('#results-course')!
const resultsPrereqs = document.querySelector<HTMLElement>('#results-prereqs')!
const resultsPaths = document.querySelector<HTMLUListElement>('#results-paths')!

const errorDiv = document.querySelector<HTMLDivElement>('#error-div')!
const errorMessage = document.querySelector<HTMLElement>('#error-message')!

interface CalculateResponse {
  course: string
  prerequisites: string | null
  paths: string[][]
}

interface ErrorResponse {
  error?: string
  message?: string
}

function showError(message: string): void {
  resultsDiv.classList.add('hidden')
  errorMessage.textContent = message
  errorDiv.classList.remove('hidden')
}

function renderResults(data: CalculateResponse): void {
  errorDiv.classList.add('hidden')
  resultsDiv.classList.remove('hidden')

  resultsCourse.textContent = data.course
  resultsPrereqs.textContent = data.prerequisites ?? 'None'

  resultsPaths.replaceChildren()

  if (data.paths.length === 0) {
    const li = document.createElement('li')
    li.textContent = 'No prerequisites — you can take this course right away.'
    resultsPaths.append(li)
    return
  }

  data.paths.forEach((path, index) => {
    const li = document.createElement('li')
    li.className = 'my-2 flex flex-wrap items-center gap-2'

    const option = document.createElement('span')
    option.className = 'font-bold'
    option.textContent = `Option ${index + 1}:`
    li.append(option)

    for (const course of path) {
      const chip = document.createElement('span')
      chip.className = 'bg-mygrey border border-solid border-mychoco rounded-xl px-2 py-1'
      chip.textContent = course
      li.append(chip)
    }

    resultsPaths.append(li)
  })
}

form.addEventListener('submit', async (event) => {
  event.preventDefault()

  const formData = new FormData(form)
  if (!String(formData.get('course-code') ?? '').trim()) {
    showError('Enter a course code, e.g. MATH 161.')
    return
  }

  submit.disabled = true
  submit.value = 'Calculating…'
  errorDiv.classList.add('hidden')
  resultsDiv.classList.add('hidden')

  try {
    const res = await fetch('/api/calculate', {
      method: 'POST',
      body: formData,
    })
    const data = (await res.json()) as CalculateResponse & ErrorResponse
    if (!res.ok) {
      showError(data.message ?? `Request failed with status ${res.status}`)
      return
    }
    renderResults(data)
  } catch (err) {
    showError(err instanceof Error ? err.message : String(err))
  } finally {
    submit.disabled = false
    submit.value = 'Calculate'
  }
})

fileInput.addEventListener('change', () => {
  fileLabel.textContent =
    fileInput.files && fileInput.files.length > 0 ? fileInput.files[0].name : 'File'
})
