import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '../utils/api'
import { joinProject, leaveProject, onActivityUpdate, offActivityUpdate } from '../utils/socket'

export default function ProjectDetail() {
  const { id } = useParams()
  const [project, setProject] = useState(null)
  const [tasks, setTasks] = useState([])
  const [activities, setActivities] = useState([])
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProject()
    joinProject(id)
    
    onActivityUpdate((activity) => {
      setActivities((prev) => [activity, ...prev].slice(0, 50))
    })

    return () => {
      leaveProject(id)
      offActivityUpdate()
    }
  }, [id])

  const fetchProject = async () => {
    try {
      const [projectRes, tasksRes] = await Promise.all([
        api.get(`/projects/${id}`),
        api.get(`/projects/${id}/tasks`)
      ])
      setProject(projectRes.data)
      setTasks(tasksRes.data)
    } catch (err) {
      console.error('Error fetching project:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleAddTask = async (e) => {
    e.preventDefault()
    try {
      await api.post(`/projects/${id}/tasks`, { title: newTaskTitle })
      setNewTaskTitle('')
      fetchProject()
    } catch (err) {
      console.error('Error adding task:', err)
    }
  }

  if (loading) return <div className="max-w-7xl mx-auto px-4 py-12">Loading...</div>

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="grid grid-cols-3 gap-8">
        <div className="col-span-2">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">{project?.name}</h1>
          <p className="text-gray-600 mb-8">{project?.description}</p>

          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4">Tasks</h2>
            <form onSubmit={handleAddTask} className="mb-4 flex gap-2">
              <input
                type="text"
                placeholder="Add a new task"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg"
                required
              />
              <button
                type="submit"
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
              >
                Add
              </button>
            </form>

            <div className="space-y-2">
              {tasks.map((task) => (
                <div key={task._id} className="bg-white p-4 rounded-lg border border-gray-200">
                  <div className="flex items-center justify-between">
                    <span>{task.title}</span>
                    <span className={`px-2 py-1 rounded text-sm ${
                      task.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {task.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold mb-4">Activity Feed</h3>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {activities.length === 0 ? (
              <p className="text-gray-500 text-sm">No activities yet</p>
            ) : (
              activities.map((activity, idx) => (
                <div key={idx} className="text-sm border-l-2 border-blue-500 pl-3 py-1">
                  <p className="font-medium text-gray-800">{activity.userEmail}</p>
                  <p className="text-gray-600">{activity.action}</p>
                  <p className="text-gray-400 text-xs">{new Date(activity.timestamp).toLocaleTimeString()}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
