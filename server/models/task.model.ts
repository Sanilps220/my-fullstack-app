import mongoose, { Schema, Document } from 'mongoose';
import { IUser, TaskStatus } from '../../shared/types.js';

export interface ITaskDocument extends Document {
    title: string;
    description?: string;
    status: TaskStatus;
    assignedTo: string | IUser; // ObjectId string or populated IUser
    createdBy: string | IUser;
    order: number;
}

const taskSchema = new Schema<ITaskDocument>(
    {
        title: { type: String, required: true },
        description: { type: String },
        status: { type: String, enum: ['todo', 'in-progress', 'done'], default: 'todo' },
        assignedTo: { type: Schema.Types.ObjectId, ref: 'User' },
        createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
        order: { type: Number, default: 0 } 
    },
    { timestamps: true }
);

taskSchema.pre('save', async function () {
    if (!this.assignedTo) {
        // Adjust query to match how you identify the admin (e.g., role: 'admin' or username: 'admin')
        const adminUser = await mongoose.model('User').findOne({ role: 'admin' });
        if (adminUser) {
            this.assignedTo = adminUser._id;
        }
    }

    if (this.isNew && this.order === 0) {
        const lastTask:any = await mongoose
            .model('Task') // Replace 'Task' with your exact model name
            .findOne({ status: this.status }) // Remove `{ status: this.status }` if order is global across all statuses
            .sort({ order: -1 })
            .select('order')
            .lean();
        this.order = lastTask ? lastTask.order + 1 : 1;
    }
});

export const Task = mongoose.model<ITaskDocument>('Task', taskSchema);