import axios from 'axios'
import User from '../models/User.js'
import Project from '../models/Project.js'

export const testApi = async () => {
  const baseURL = 'http://localhost:3001/api'

  try {
    // Test registration
    console.log('Testing registration...')
    const registerRes = await axios.post(`${baseURL}/auth/register`, {
      name: 'Test User',
      email: 'test@example.com',
      password: 'testpass123',
    })
    const token = registerRes.data.token
    console.log('Registration successful')

    // Test project creation
    console.log('Testing project creation...')
    const projectRes = await axios.post(
      `${baseURL}/projects`,
      { name: 'Test Project', description: 'A test project' },
      { headers: { Authorization: `Bearer ${token}` } }
    )
    console.log('Project created successfully')

    // Test project retrieval
    console.log('Testing project retrieval...')
    const projectsRes = await axios.get(`${baseURL}/projects`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    console.log(`Found ${projectsRes.data.length} projects`)

    console.log('All tests passed!')
  } catch (error) {
    console.error('Test failed:', error.response?.data || error.message)
    process.exit(1)
  }
}
