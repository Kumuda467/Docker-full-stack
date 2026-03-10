import io from 'socket.io-client'

let socket = null

export const initSocket = (token) => {
  const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3001'
  
  socket = io(SOCKET_URL, {
    auth: {
      token,
    },
  })

  socket.on('connect', () => {
    console.log('Connected to server')
  })

  socket.on('connect_error', (error) => {
    console.error('Connection error:', error)
  })

  return socket
}

export const getSocket = () => socket

export const joinProject = (projectId) => {
  if (socket) {
    socket.emit('join-project', projectId)
  }
}

export const leaveProject = (projectId) => {
  if (socket) {
    socket.emit('leave-project', projectId)
  }
}

export const onActivityUpdate = (callback) => {
  if (socket) {
    socket.on('activity-update', callback)
  }
}

export const offActivityUpdate = () => {
  if (socket) {
    socket.off('activity-update')
  }
}
