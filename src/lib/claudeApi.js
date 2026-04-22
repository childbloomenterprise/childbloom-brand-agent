import axios from 'axios'

export async function generateContent(rawInput, contentType) {
  const response = await axios.post('/api/generate-content', {
    rawInput: rawInput.trim(),
    contentType,
  })
  return response.data
}

export async function generateReply(comment) {
  const response = await axios.post('/api/generate-reply', {
    comment: comment.trim(),
  })
  return response.data
}
