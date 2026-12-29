import pollHandler from '../[...route].js'

export default function handler(request, response) {
  return pollHandler({
    ...request,
    query: { ...request.query, route: ['poll', 'results'] },
  }, response)
}
