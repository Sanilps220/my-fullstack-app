import React, { useEffect, useRef, useState } from 'react';
import {
  DndContext,
  pointerWithin,
  PointerSensor,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragOverEvent,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
} from '@dnd-kit/sortable';
import {
  TaskQueryParams,
  fetchTasks,
  createTask,
  updateTask,
  deleteTask,
} from '../api/index';
import { TaskColumn } from '../components/TaskColumn';
import type { ITask, TaskStatus } from '../../../shared/types';
import './TasksPage.css';

const isTaskStatus = (value: string | undefined): value is TaskStatus =>
  value === 'todo' || value === 'in-progress' || value === 'done';

const getTargetStatus = (overId: string, tasks: ITask[]) => {
  const status = overId.startsWith('column:')
    ? overId.slice('column:'.length)
    : tasks.find((task) => task._id === overId)?.status;
  return isTaskStatus(status) ? status : undefined;
};

const taskCollisionDetection: CollisionDetection = (args) =>
  pointerWithin(args).filter((collision) => collision.id !== args.active.id);

const TasksPage = () => {
  const [tasks, setTasks] = useState<ITask[]>([]);
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const dragOrigin = useRef<{
    taskId: string;
    status: TaskStatus;
    order: number;
    index: number;
  } | null>(null);
  const [filters, setFilters] = useState<TaskQueryParams>({
    search: '',
    sortBy: 'order',
    sortOrder: 'asc',
  });

  const sensors = useSensors(useSensor(PointerSensor));
  const isCustomOrder = filters.sortBy === 'order' && filters.sortOrder === 'asc';

  useEffect(() => {
    fetchTasks(filters)
      .then((fetchedTasks) => setTasks(fetchedTasks ?? []))
      .catch(console.error);
  }, [filters]);

  const handleAdd = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim()) return;

    await createTask({ title: title.trim(), status });
    const refreshedTasks = await fetchTasks(filters);
    setTasks(refreshedTasks ?? []);
    setTitle('');
  };

  const handleDelete = async (_id: string) => {
    await deleteTask(_id).then((res) => {
      if (res) setTasks((previous) => previous.filter((task) => task._id !== _id))

    });
  };

  const handleEdit = async (_id: string, nextTitle: string) => {
    setTasks((previous) => previous.map((task) => (
      task._id === _id ? { ...task, title: nextTitle } : task
    )));
    await updateTask(_id, { title: nextTitle });
  };

  const restoreDragPreview = () => {
    const origin = dragOrigin.current;
    dragOrigin.current = null;
    if (!origin) return;

    setTasks((previous) => {
      const draggedTask = previous.find((task) => task._id === origin.taskId);
      if (!draggedTask) return previous;

      const withoutDraggedTask = previous.filter((task) => task._id !== origin.taskId);
      withoutDraggedTask.splice(
        Math.min(origin.index, withoutDraggedTask.length),
        0,
        { ...draggedTask, status: origin.status, order: origin.order },
      );
      return withoutDraggedTask;
    });
  };

  const handleDragStart = ({ active }: DragStartEvent) => {
    const taskId = String(active.id);
    const index = tasks.findIndex((task) => task._id === taskId);
    const task = tasks[index];
    if (!task) return;
    dragOrigin.current = { taskId, status: task.status, order: task.order, index };
  };

  const handleDragOver = ({ active, over }: DragOverEvent) => {
    if (!over) return;

    const taskId = String(active.id);
    const targetStatus = getTargetStatus(String(over.id), tasks);
    if (!targetStatus) return;

    setTasks((previous) => {
      const draggedTask = previous.find((task) => task._id === taskId);
      if (!draggedTask || draggedTask.status === targetStatus) return previous;

      const withoutDraggedTask = previous.filter((task) => task._id !== taskId);
      const origin = dragOrigin.current;
      const maxOrder = withoutDraggedTask.reduce(
        (currentMax, task) => task.status === targetStatus
          ? Math.max(currentMax, task.order)
          : currentMax,
        Number.NEGATIVE_INFINITY,
      );
      const movedTask = targetStatus === origin?.status
        ? { ...draggedTask, status: targetStatus, order: origin.order }
        : {
          ...draggedTask,
          status: targetStatus,
          order: Number.isFinite(maxOrder) ? maxOrder + 1000 : 0,
        };

      if (targetStatus === origin?.status) {
        withoutDraggedTask.splice(
          Math.min(origin.index, withoutDraggedTask.length),
          0,
          movedTask,
        );
      } else {
        withoutDraggedTask.push(movedTask);
      }
      return withoutDraggedTask;
    });
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    const activeId = String(active.id);
    const origin = dragOrigin.current;
    if (!over || !origin || origin.taskId !== activeId) {
      restoreDragPreview();
      return;
    }

    const overId = String(over.id);
    const activeTask = tasks.find((task) => task._id === activeId);
    const targetStatus = getTargetStatus(overId, tasks);
    if (!activeTask || !targetStatus || activeId === overId) {
      restoreDragPreview();
      return;
    }

    if (targetStatus === origin.status && activeTask.status !== origin.status) {
      restoreDragPreview();
      return;
    }

    dragOrigin.current = null;
    if (targetStatus !== origin.status) {
      if (activeTask.status !== targetStatus) {
        setTasks((previous) => {
          const draggedTask = previous.find((task) => task._id === activeId);
          if (!draggedTask) return previous;
          const maxOrder = previous.reduce(
            (max, task) => task._id !== activeId && task.status === targetStatus
              ? Math.max(max, task.order)
              : max,
            Number.NEGATIVE_INFINITY,
          );
          return [
            ...previous.filter((task) => task._id !== activeId),
            {
              ...draggedTask,
              status: targetStatus,
              order: Number.isFinite(maxOrder) ? maxOrder + 1000 : 0,
            },
          ];
        });
      }

      try {
        const updatedTask = await updateTask(activeId, { status: targetStatus });
        setTasks((previous) => previous.map((task) => (
          task._id === updatedTask._id ? updatedTask : task
        )));
      } catch (error) {
        console.error('Status update failed; refreshing tasks.', error);
        fetchTasks(filters).then((refreshedTasks) => {
          setTasks(refreshedTasks ?? []);
        }).catch(console.error);
      }
      return;
    }

    if (!isCustomOrder || filters.search?.trim() || overId.startsWith('column:')) return;

    const columnTasks = tasks.filter((task) => task.status === activeTask.status);
    const oldIndex = columnTasks.findIndex((task) => task._id === activeId);
    const newIndex = columnTasks.findIndex((task) => task._id === overId);
    if (oldIndex < 0 || newIndex < 0) return;

    const updatedColumn = arrayMove(columnTasks, oldIndex, newIndex)
      .map((task, index) => ({ ...task, order: index * 1000 }));
    const updatesById = new Map(updatedColumn.map((task) => [task._id, task]));
    setTasks((previous) => previous.map((task) => updatesById.get(task._id) ?? task));

    try {
      await Promise.all(updatedColumn.map((task) =>
        updateTask(task._id, { order: task.order })
      ));
    } catch (error) {
      console.error('Reorder failed; refreshing tasks.', error);
      fetchTasks(filters).then((refreshedTasks) => {
        setTasks(refreshedTasks ?? []);
      }).catch(console.error);
    }
  };

  return (
    <main className="task-page">
      <div className="task-page-content">
        <header className="task-page-header">
          <div>
            <p className="task-page-eyebrow">YOUR WORKSPACE</p>
            <h1>Task Manager</h1>
            <p className="task-page-subtitle">Plan your work and keep everything moving.</p>
          </div>
          <div className="task-count" aria-live="polite">
            <span>{tasks.length}</span>
            <span>{tasks.length === 1 ? 'task' : 'tasks'}</span>
          </div>
        </header>

        <section className="task-panel" aria-labelledby="create-task-heading">
          <div className="task-panel-heading">
            <h2 id="create-task-heading">Add a task</h2>
            <p>Capture what you need to get done.</p>
          </div>
          <form className="task-create-form" onSubmit={handleAdd}>
            <label className="visually-hidden" htmlFor="new-task-title">Task title</label>
            <input
              id="new-task-title"
              className="task-control"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="What needs to be done?"
              required
            />
            <label className="visually-hidden" htmlFor="new-task-status">Task status</label>
            <select
              id="new-task-status"
              className="task-control"
              value={status}
              onChange={(event) => setStatus(event.target.value as TaskStatus)}
            >
              <option value="todo">To do</option>
              <option value="in-progress">In progress</option>
              <option value="done">Done</option>
            </select>
            <button className="task-primary-button" type="submit">Add task</button>
          </form>
        </section>

        <section className="task-panel task-list-panel" aria-labelledby="task-list-heading">
          <div className="task-list-heading">
            <div className="task-panel-heading">
              <h2 id="task-list-heading">Your tasks</h2>
              <p>Drag tasks between columns to update their status.</p>
            </div>
            <div className="task-filters">
              <label className="visually-hidden" htmlFor="task-search">Search tasks</label>
              <input
                id="task-search"
                className="task-control task-search"
                placeholder="Search tasks..."
                value={filters.search}
                onChange={(event) => setFilters({ ...filters, search: event.target.value })}
              />
              <label className="visually-hidden" htmlFor="task-sort-by">Sort tasks by</label>
              <select
                id="task-sort-by"
                className="task-control"
                value={filters.sortBy}
                onChange={(event) => setFilters({ ...filters, sortBy: event.target.value })}
              >
                <option value="order">Custom order</option>
                <option value="createdAt">Date created</option>
              </select>
              <label className="visually-hidden" htmlFor="task-sort-order">Sort direction</label>
              <select
                id="task-sort-order"
                className="task-control task-sort-direction"
                value={filters.sortOrder}
                onChange={(event) => setFilters({
                  ...filters,
                  sortOrder: event.target.value as 'asc' | 'desc',
                })}
              >
                <option value="asc">Ascending</option>
                <option value="desc">Descending</option>
              </select>
            </div>
          </div>

          <DndContext
            sensors={sensors}
            collisionDetection={taskCollisionDetection}
            onDragEnd={handleDragEnd}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragCancel={restoreDragPreview}
          >
            <div className="task-board">
              {([
                { status: 'todo', title: 'To do' },
                { status: 'in-progress', title: 'In progress' },
                { status: 'done', title: 'Done' },
              ] as const).map((column) => (
                <TaskColumn
                  key={column.status}
                  status={column.status}
                  title={column.title}
                  tasks={tasks.filter((task) => task.status === column.status)}
                  onDelete={handleDelete}
                  onEdit={handleEdit}
                />
              ))}
            </div>
          </DndContext>
        </section>
      </div>
    </main>
  );
};

export default TasksPage;
