import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ITask } from '../../../shared/types';


interface Props {
  task: ITask;
  isDragDisabled: boolean;
  onDelete: (id: string) => void;
  onEdit: (id: string, title: string) => void;
}

export function TodoItem({ task, isDragDisabled, onDelete, onEdit }: Props) {
  const [isEditing, setIsEditing] = React.useState(false);
  const [taskTitle, setTaskTitle] = React.useState(task.title);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task._id,
    disabled: isDragDisabled,
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className={`todo-item${isDragging ? ' is-dragging' : ''}`}>
      <div className="todo-item-content">
        {/* Drag Handle */}
        <span
          {...attributes}
          {...listeners}
          className="todo-drag-handle"
          tabIndex={isDragDisabled ? -1 : 0}
          title={isDragDisabled ? 'Dragging is disabled' : 'Drag to reorder or change status'}
        >
          ⋮⋮
        </span>

        <div className="todo-item-title">
          {isEditing ? (
            <input
              className="todo-title-input"
              type="text"
              aria-label="Edit task title"
              value={taskTitle}
              onChange={(event) => setTaskTitle(event.target.value)}
            />
          ) : (
            <span>{task.title}</span>
          )}
        </div>

        <small className="todo-status-badge" data-status={task.status}>
          {task.status}
        </small>
      </div>

      <div className="todo-item-actions">
        <button
          type="button"
          className="todo-action-button todo-action-button--edit"
        onClick={() => { 
          if (isEditing) { 
            onEdit(task._id, taskTitle); 
          } 
          setIsEditing(!isEditing); 
          }}
        >
          {isEditing ? 'Save' : 'Edit'}
        </button>
        <button
          type="button"
          className="todo-action-button todo-action-button--delete"
          onClick={() => onDelete(task._id)}
        >
          Delete
        </button>
      </div>
    </div>
  );
}
