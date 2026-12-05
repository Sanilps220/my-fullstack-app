import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import type { ITask, TaskStatus } from '../../../shared/types';
import { TodoItem } from './TodoItem';

interface Props {
  status: TaskStatus;
  title: string;
  tasks: ITask[];
  onDelete: (id: string) => void;
  onEdit: (id: string, title: string) => void;
}

export function TaskColumn({ status, title, tasks, onDelete, onEdit }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: `column:${status}` });

  return (
    <section className={`task-column${isOver ? ' is-over' : ''}`} data-status={status}>
      <header className="task-column-header">
        <h3>{title}</h3>
        <span className="task-column-count">{tasks.length}</span>
      </header>
      <div className="task-column-dropzone" ref={setNodeRef}>
        <SortableContext
          items={tasks.map((task) => task._id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="task-column-items">
            {tasks.map((task) => (
              <TodoItem
                key={task._id}
                task={task}
                isDragDisabled={false}
                onDelete={onDelete}
                onEdit={onEdit}
              />
            ))}
          </div>
        </SortableContext>
        {tasks.length === 0 && (
          <p className="task-column-empty">Drop a task here</p>
        )}
      </div>
    </section>
  );
}
