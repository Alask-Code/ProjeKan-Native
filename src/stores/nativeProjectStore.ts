import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type ProjectStatus = "unstarted" | "progress" | "finished" | "continuous" | "warning" | "archived";
export type ProjectPropertyType = "text" | "number" | "date" | "select" | "checkbox" | "url" | "releases";
export type Release = { id: string; version: string; date: string; url: string; changelogUrl: string };
export type ProjectProperty = { id: string; name: string; type: ProjectPropertyType; value: string | number | boolean | Release[]; options?: string[] };
export type Project = {
  id: number;
  name: string;
  description: string;
  status: ProjectStatus;
  category: "unstarted" | "in-development" | "finished" | "active" | "inactive" | "warning";
  priority: "Baixa" | "Média" | "Alta";
  owner: string;
  createdAt: number;
  updatedAt?: number;
  dueDate?: string;
  repositoryUrl?: string;
  softwareDocumentDesignUrl?: string;
  notes?: string;
  logo?: string | number;
  backgroundImage?: string | number;
  properties?: ProjectProperty[];
  sortOrder?: number;
  taskListId?: string;
};
export type ProjectDraft = Omit<Project, "id" | "createdAt" | "updatedAt">;

type Store = {
  projects: Project[];
  hiddenColumns: ProjectStatus[];
  setHiddenColumns: (update: ProjectStatus[] | ((current: ProjectStatus[]) => ProjectStatus[])) => void;
  showHiddenColumns: boolean;
  setShowHiddenColumns: (show: boolean) => void;
  addProject: (project: ProjectDraft) => void;
  updateProject: (id: number, updates: Partial<Project>) => void;
  deleteProject: (id: number) => void;
  clearAllProjects: () => void;
  importProjects: (projects: Project[]) => void;
  assignOwnerName: (previousName: string, nextName: string) => void;
  moveProject: (id: number, status: ProjectStatus) => void;
  moveProjectToPosition: (id: number, status: ProjectStatus, index: number) => void;
};

function normalizeProjects(projects: Project[]) {
  const usedProjectIds = new Set<number>();
  let nextProjectId = projects.reduce((maximum, project) => Number.isFinite(project.id) ? Math.max(maximum, project.id) : maximum, 0);
  return projects.map((project) => {
    let id = Number.isFinite(project.id) ? project.id : ++nextProjectId;
    if (usedProjectIds.has(id)) id = ++nextProjectId;
    usedProjectIds.add(id);
    const usedPropertyIds = new Set<string>();
    const properties = (project.properties ?? []).map((property, propertyIndex) => {
      const baseId = typeof property.id === 'string' && property.id ? property.id : `property-${propertyIndex}`;
      let propertyId = baseId;
      let suffix = 1;
      while (usedPropertyIds.has(propertyId)) propertyId = `${baseId}-${suffix++}`;
      usedPropertyIds.add(propertyId);
      let value = property.value;
      if (Array.isArray(value)) {
        const usedReleaseIds = new Set<string>();
        value = value.map((release, releaseIndex) => {
          const baseReleaseId = typeof release.id === 'string' && release.id ? release.id : `release-${releaseIndex}`;
          let releaseId = baseReleaseId;
          let releaseSuffix = 1;
          while (usedReleaseIds.has(releaseId)) releaseId = `${baseReleaseId}-${releaseSuffix++}`;
          usedReleaseIds.add(releaseId);
          return { ...release, id: releaseId };
        });
      }
      return { ...property, id: propertyId, value };
    });
    return { ...project, id, properties };
  });
}

const useNativeProjects = create<Store>()(persist((set, get) => ({
  projects: [],
  hiddenColumns: [],
  setHiddenColumns: (update) => set((state) => ({ hiddenColumns: typeof update === "function" ? update(state.hiddenColumns) : update })),
  showHiddenColumns: true,
  setShowHiddenColumns: (show) => set({ showHiddenColumns: show }),
  addProject: (project) => {
    const id = Math.max(0, ...get().projects.map((item) => item.id)) + 1;
    const createdAt = Date.now();
    set((state) => ({ projects: [{ ...project, id, createdAt, updatedAt: createdAt }, ...state.projects] }));
  },
  updateProject: (id, updates) => set((state) => ({ projects: state.projects.map((project) => project.id === id ? { ...project, ...updates, updatedAt: Date.now() } : project) })),
  deleteProject: (id) => set((state) => ({ projects: state.projects.filter((project) => project.id !== id) })),
  clearAllProjects: () => set({ projects: [] }),
  importProjects: (projects) => set({ projects: normalizeProjects(projects) }),
  assignOwnerName: (previousName, nextName) => set((state) => ({ projects: state.projects.map((project) => project.owner === previousName ? { ...project, owner: nextName, updatedAt: Date.now() } : project) })),
  moveProject: (id, status) => set((state) => ({ projects: state.projects.map((project) => project.id === id ? { ...project, status } : project) })),
  moveProjectToPosition: (id, status, index) => set((state) => {
    const moving = state.projects.find((project) => project.id === id);
    if (!moving) return {};
    const sourceStatus = moving.status ?? "unstarted";
    const fallbackOrder = new Map(state.projects.map((project, order) => [project.id, order]));
    const sortItems = (items: Project[]) => items.sort((a, b) => (a.sortOrder ?? fallbackOrder.get(a.id) ?? 0) - (b.sortOrder ?? fallbackOrder.get(b.id) ?? 0));
    const sourceItems = sortItems(state.projects.filter((project) => (project.status ?? "unstarted") === sourceStatus && project.id !== id));
    const destinationItems = sourceStatus === status
      ? sourceItems
      : sortItems(state.projects.filter((project) => (project.status ?? "unstarted") === status));
    destinationItems.splice(Math.max(0, Math.min(index, destinationItems.length)), 0, { ...moving, status });
    const orderById = new Map(destinationItems.map((project, order) => [project.id, order]));
    const sourceOrderById = sourceStatus === status ? orderById : new Map(sourceItems.map((project, order) => [project.id, order]));
    return { projects: state.projects.map((project) => {
      if (project.id === id || (project.status ?? "unstarted") === status) return { ...project, status: project.id === id ? status : project.status, sortOrder: orderById.get(project.id) };
      if (sourceStatus !== status && (project.status ?? "unstarted") === sourceStatus) return { ...project, sortOrder: sourceOrderById.get(project.id) };
      return project;
    }) };
  }),
}), {
  name: "projekan-projects-native",
  storage: createJSONStorage(() => AsyncStorage),
  version: 8,
  migrate: (persisted: any) => {
    const projects: Project[] = Array.isArray(persisted?.projects)
      ? persisted.projects.map(({ isTemplate: _isTemplate, ...project }: Project & { isTemplate?: boolean }) => project)
      : [];
    const validStatuses: ProjectStatus[] = ["unstarted", "progress", "finished", "continuous", "warning", "archived"];
    const hiddenColumns = Array.isArray(persisted?.hiddenColumns) ? persisted.hiddenColumns.filter((status: unknown): status is ProjectStatus => validStatuses.includes(status as ProjectStatus)) : [];
    const showHiddenColumns = typeof persisted?.showHiddenColumns === "boolean" ? persisted.showHiddenColumns : true;
    return { ...persisted, projects: normalizeProjects(projects), hiddenColumns, showHiddenColumns };
  },
}));

export default useNativeProjects;
