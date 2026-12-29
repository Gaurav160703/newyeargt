import pollHandler from '../[...route].js'

export default function handler(request, response) {
  request.query = { ...request.query, route: ['poll', 'results'] }
  return pollHandler(request, response)
}
