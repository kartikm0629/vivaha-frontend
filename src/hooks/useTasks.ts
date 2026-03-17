'use client'
import { useState, useEffect, useCallback } from 'react'
import { taskService } from '@/services/task.service'
import type { Task, CreateTaskPayload, UpdateTaskPayload } from '@/types/task.types'

export function useTasks(weddingId: string) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetch = useCallback(async () => {
    if (!weddingId) return
    setIsLoading(true)
    try {
      const data = await taskService.getAll(weddingId)
      setTasks(data)
    } catch {
      setError('Failed to load tasks')
    } finally {
      setIsLoading(false)
    }
  }, [weddingId])

  useEffect(() => { fetch() }, [fetch])

  const addTask = async (payload: CreateTaskPayload) => {
    const task = await taskService.create(weddingId, payload)
    setTasks(prev => [...prev, task])
    return task
  }

  const updateTask = async (id: string, payload: UpdateTaskPayload) => {
    const updated = await taskService.update(weddingId, id, payload)
    setTasks(prev => prev.map(t => t.id === id ? updated : t))
    return updated
  }

  const removeTask = async (id: string) => {
    await taskService.delete(weddingId, id)
    setTasks(prev => prev.filter(t => t.id !== id))
  }

  const completedCount = tasks.filter(t => t.status === 'completed').length
  const pendingCount = tasks.filter(t => t.status === 'pending').length

  return { tasks, isLoading, error, completedCount, pendingCount, addTask, updateTask, removeTask, refresh: fetch }
}
