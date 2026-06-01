import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  projectsStore,
  subscribe,
  tasksStore,
  type Priority,
  type Status,
  type Task,
} from "@/lib/store";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/project/$id")({
  head: () => ({ meta: [{ title: "Projeto — Gerenciador de Tarefas" }] }),
  component: ProjectPage,
});

const COLUMNS: { key: Status; label: string }[] = [
  { key: "todo", label: "A fazer" },
  { key: "doing", label: "Em progresso" },
  { key: "done", label: "Concluído" },
];

const PRIORITY_LABEL: Record<Priority, string> = {
  low: "Baixa",
  medium: "Média",
  high: "Alta",
};

const PRIORITY_CLASS: Record<Priority, string> = {
  low: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  medium: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  high: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
};

function ProjectPage() {
  const user = useAuth();
  const { id } = Route.useParams();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [open, setOpen] = useState(false);

  const project = useMemo(() => projectsStore.get(id), [id, tasks.length]);

  useEffect(() => {
    const refresh = () => setTasks(tasksStore.list(id));
    refresh();
    return subscribe(refresh);
  }, [id]);

  if (!user) return <Navigate to="/auth" />;
  if (!project || project.userId !== user.id) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="mb-4 text-muted-foreground">Projeto não encontrado.</p>
          <Link to="/"><Button variant="outline">Voltar</Button></Link>
        </div>
      </div>
    );
  }

  const handleCreate = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    tasksStore.create({
      projectId: id,
      title: String(fd.get("title")),
      description: String(fd.get("description") || ""),
      dueDate: (fd.get("dueDate") as string) || null,
      priority: (fd.get("priority") as Priority) || "medium",
      status: (fd.get("status") as Status) || "todo",
    });
    setOpen(false);
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="border-b bg-background">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <Link to="/">
              <Button variant="ghost" size="sm"><ArrowLeft className="mr-1 h-4 w-4" /> Projetos</Button>
            </Link>
            <h1 className="text-lg font-semibold">{project.name}</h1>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="mr-2 h-4 w-4" /> Nova tarefa</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Nova tarefa</DialogTitle></DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Título</Label>
                  <Input id="title" name="title" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Descrição</Label>
                  <Textarea id="description" name="description" rows={3} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="dueDate">Prazo</Label>
                    <Input id="dueDate" name="dueDate" type="date" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="priority">Prioridade</Label>
                    <Select name="priority" defaultValue="medium">
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Baixa</SelectItem>
                        <SelectItem value="medium">Média</SelectItem>
                        <SelectItem value="high">Alta</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select name="status" defaultValue="todo">
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {COLUMNS.map((c) => (
                        <SelectItem key={c.key} value={c.key}>{c.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <DialogFooter><Button type="submit">Criar tarefa</Button></DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <div className="grid gap-4 md:grid-cols-3">
          {COLUMNS.map((col) => {
            const items = tasks.filter((t) => t.status === col.key);
            return (
              <div key={col.key} className="rounded-lg bg-background/60 p-3">
                <div className="mb-3 flex items-center justify-between px-1">
                  <h2 className="text-sm font-semibold">{col.label}</h2>
                  <span className="text-xs text-muted-foreground">{items.length}</span>
                </div>
                <div className="space-y-2">
                  {items.map((t) => <TaskCard key={t.id} task={t} />)}
                  {items.length === 0 && (
                    <p className="px-1 text-xs text-muted-foreground">Sem tarefas</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}

function TaskCard({ task }: { task: Task }) {
  const overdue =
    task.dueDate && task.status !== "done" && new Date(task.dueDate) < new Date(new Date().toDateString());
  return (
    <Card className="group p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1">
          <div className="text-sm font-medium leading-tight">{task.title}</div>
          {task.description && (
            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{task.description}</p>
          )}
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 opacity-0 group-hover:opacity-100"
          onClick={() => tasksStore.remove(task.id)}
        >
          <Trash2 className="h-3.5 w-3.5 text-destructive" />
        </Button>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Badge className={PRIORITY_CLASS[task.priority]} variant="secondary">
          {PRIORITY_LABEL[task.priority]}
        </Badge>
        {task.dueDate && (
          <Badge variant={overdue ? "destructive" : "outline"} className="text-xs">
            {new Date(task.dueDate).toLocaleDateString("pt-BR")}
          </Badge>
        )}
        <Select
          value={task.status}
          onValueChange={(v) => tasksStore.update(task.id, { status: v as Status })}
        >
          <SelectTrigger className="ml-auto h-7 w-auto gap-1 border-0 bg-transparent px-2 text-xs shadow-none focus:ring-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {COLUMNS.map((c) => (
              <SelectItem key={c.key} value={c.key}>{c.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </Card>
  );
}
