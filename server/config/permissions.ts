import { AuthenticatedUser } from "../middlewares/auth.middleware.ts";

const permissions = [{
    module: 'task',
    role: {
        admin: {
            can: ['create', 'read', 'update', 'delete', 'list'],
        },
        user: {
            can: ['create', 'read', 'update'],
        },
        manager: {
            can: ['create', 'read', 'update'],
        },
    }
}]

export const accessFilter = (user: AuthenticatedUser, action: string, module: string) => {
    const rolePermissions = permissions.find(p => p.module === module)?.role[user.role];
    if (!rolePermissions || !rolePermissions.can.includes(action)) {
        throw new Error('Access denied');
    }
}