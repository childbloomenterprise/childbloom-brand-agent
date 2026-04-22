import axios from 'axios'

export async function generateVisual(text, platform, style) {
  const response = await axios.post('/api/generate-visual', {
    text: text.trim(),
    platform,
    style,
  })
  return response.data
}
