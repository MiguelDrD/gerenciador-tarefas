import { createFileRoute, Link, useNavigate, Navigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { auth, projectsStore, subscribe, tasksStore, type Project } from "@/lib/store";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trash2, FolderKanban, LogOut, Plus } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Meus Projetos — Gerenciador de Tarefas" },
      { name: "description", content: "Gerencie projetos e tarefas com prazo, prioridade e status." },
    ],
  }),
  component: ProjectsPage,
});

function ProjectsPage() {
  const user = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [name, setName] = useState("");

  useEffect(() => {
    if (!user) return;
    const refresh = () => setProjects(projectsStore.list(user.id));
    refresh();
    return subscribe(refresh);
  }, [user]);

  if (!user) return <Navigate to="/auth" />;

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    projectsStore.create(user.id, name.trim());
    setName("");
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="border-b bg-background">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <FolderKanban className="h-5 w-5 text-primary" />
            <h1 className="text-lg font-semibold">Gerenciador de Tarefas</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">{user.name}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                auth.logout();
                navigate({ to: "/auth" });
              }}
            >
              <LogOut className="mr-2 h-4 w-4" /> Sair
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-base">Novo projeto</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="flex gap-2">
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nome do projeto"
              />
              <Button type="submit"><Plus className="mr-2 h-4 w-4" /> Criar</Button>
            </form>
          </CardContent>
        </Card>

        <h2 className="mb-3 text-sm font-medium text-muted-foreground">Seus projetos</h2>
        {projects.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhum projeto ainda. Crie o primeiro acima.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => {
              const count = tasksStore.list(p.id).length;
              return (
                <Card key={p.id} className="group transition hover:shadow-md">
                  <CardContent className="flex items-center justify-between p-4">
                    <Link
                      to="/project/$id"
                      params={{ id: p.id }}
                      className="flex-1"
                    >
                      <div className="font-medium">{p.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {count} {count === 1 ? "tarefa" : "tarefas"}
                      </div>
                    </Link>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="opacity-0 group-hover:opacity-100"
                      onClick={() => {
                        if (confirm(`Excluir projeto "${p.name}"?`)) projectsStore.remove(p.id);
                      }}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
