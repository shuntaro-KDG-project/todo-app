export type Todo = {
    id: number;
    title: string;
    completed: boolean;
    createdAt: string;
    workspaceId?: string;
}

export type Workspace = {
    id: string;
    name: string;
    color: string;
    taskCount: number;
}