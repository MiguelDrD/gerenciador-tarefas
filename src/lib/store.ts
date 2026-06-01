// Local persistence layer (localStorage) — keeps the app fully portable.
// Roda em qualquer máquina sem precisar de backend.

export type Priority = "low" | "medium" | "high";
export type Status = "todo" | "doing" | "done";

export interface User {
  id: string;
  name: string;
  email: string;
  password: string; // demo only — não usar em produção
}

export interface Project {
  id: string;
  userId: string;
  name: string;
  createdAt: string;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  dueDate: string | null;
  priority: Priority;
  status: Status;
  createdAt: string;
}

const KEYS = {
  users: "tm.users",
  session: "tm.session",
  projects: "tm.projects",
  tasks: "tm.tasks",
};

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event("tm:change"));
}

export const uid = () =>
  Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

// --- Auth ---
export const auth = {
  current(): User | null {
    const id = read<string | null>(KEYS.session, null);
    if (!id) return null;
    return read<User[]>(KEYS.users, []).find((u) => u.id === id) ?? null;
  },
  signup(name: string, email: string, password: string): User {
    const users = read<User[]>(KEYS.users, []);
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error("Já existe uma conta com este email.");
    }
    const user: User = { id: uid(), name, email, password };
    users.push(user);
    write(KEYS.users, users);
    write(KEYS.session, user.id);
    return user;
  },
  login(email: string, password: string): User {
    const user = read<User[]>(KEYS.users, []).find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password,
    );
    if (!user) throw new Error("Email ou senha inválidos.");
    write(KEYS.session, user.id);
    return user;
  },
  logout() {
    write(KEYS.session, null);
  },
};

// --- Projects ---
export const projectsStore = {
  list(userId: string): Project[] {
    return read<Project[]>(KEYS.projects, [])
      .filter((p) => p.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  get(id: string): Project | undefined {
    return read<Project[]>(KEYS.projects, []).find((p) => p.id === id);
  },
  create(userId: string, name: string): Project {
    const all = read<Project[]>(KEYS.projects, []);
    const p: Project = { id: uid(), userId, name, createdAt: new Date().toISOString() };
    all.push(p);
    write(KEYS.projects, all);
    return p;
  },
  remove(id: string) {
    write(
      KEYS.projects,
      read<Project[]>(KEYS.projects, []).filter((p) => p.id !== id),
    );
    write(
      KEYS.tasks,
      read<Task[]>(KEYS.tasks, []).filter((t) => t.projectId !== id),
    );
  },
};

// --- Tasks ---
export const tasksStore = {
  list(projectId: string): Task[] {
    return read<Task[]>(KEYS.tasks, [])
      .filter((t) => t.projectId === projectId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  },
  create(t: Omit<Task, "id" | "createdAt">): Task {
    const all = read<Task[]>(KEYS.tasks, []);
    const task: Task = { ...t, id: uid(), createdAt: new Date().toISOString() };
    all.push(task);
    write(KEYS.tasks, all);
    return task;
  },
  update(id: string, patch: Partial<Task>) {
    write(
      KEYS.tasks,
      read<Task[]>(KEYS.tasks, []).map((t) => (t.id === id ? { ...t, ...patch } : t)),
    );
  },
  remove(id: string) {
    write(
      KEYS.tasks,
      read<Task[]>(KEYS.tasks, []).filter((t) => t.id !== id),
    );
  },
};

export function subscribe(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("tm:change", cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener("tm:change", cb);
    window.removeEventListener("storage", cb);
  };
}
