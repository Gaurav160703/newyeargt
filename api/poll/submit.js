import pollHandler from '../[...route].js'

export default function handler(request, response) {
  request.query = { ...request.query, route: ['poll', 'submit'] }
  return pollHandler(request, response)
}
