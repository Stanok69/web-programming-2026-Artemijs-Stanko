import { Route, Routes } from "react-router";
import { fetchDeadlines, fetchProjects } from "./api";
import Layout from "./components/Layout";
import { isProjectList } from "./guards";
import { useFetch } from "./hooks/useFetch";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { deleteMyData } from "./privacy";
import DashboardPage from "./pages/DashboardPage";
import DeadlinesPage from "./pages/DeadlinesPage";
import NotFoundPage from "./pages/NotFoundPage";
import PrivacyPage from "./pages/PrivacyPage";
import ProjectDetailsPage from "./pages/ProjectDetailsPage";
import ProjectsPage from "./pages/ProjectsPage";
import type { LoadState, Project } from "./types";

const STORAGE_KEY = "campusflow.week10.localProjects";

function withLocalProjects(
  state: LoadState<Project[]>,
  local: Project[],
): LoadState<Project[]> {
  if (state.status !== "success") {
    return state;
  }

  return { status: "success", data: [...state.data, ...local] };
}

function App() {
  const { state: projects, retry: onRetryProjects } = useFetch(fetchProjects);
  const { state: deadlines, retry: onRetryDeadlines } = useFetch(fetchDeadlines);
  const [localProjects, setLocalProjects] = useLocalStorage<Project[]>(
    STORAGE_KEY,
    [],
    isProjectList,
  );

  const allProjects = withLocalProjects(projects, localProjects);

  const activeCountText =
    allProjects.status === "success"
      ? String(allProjects.data.filter((project) => project.status === "active").length)
      : allProjects.status === "loading"
        ? "…"
        : "–";

  function addProject(project: Project): void {
    setLocalProjects([...localProjects, project]);
  }

  // Secība ir svarīga: setLocalProjects([]) pats ieraksta "[]" localStorage.
  // Tāpēc VISPIRMS notīrām stāvokli, un TIKAI TAD izdzēšam visu no localStorage.
  function deleteAll(): void {
    setLocalProjects([]);
    try {
      deleteMyData(localStorage);
    } catch {
      // Bloķēts localStorage — tur arī nav ko dzēst.
    }
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route
          index
          element={
            <DashboardPage
              deadlines={deadlines}
              activeCountText={activeCountText}
              onRetryDeadlines={onRetryDeadlines}
            />
          }
        />
        <Route
          path="projects"
          element={
            <ProjectsPage
              projects={allProjects}
              onRetry={onRetryProjects}
              onAddProject={addProject}
            />
          }
        />
        <Route
          path="projects/:projectId"
          element={<ProjectDetailsPage projects={allProjects} onRetry={onRetryProjects} />}
        />
        <Route
          path="deadlines"
          element={<DeadlinesPage deadlines={deadlines} onRetry={onRetryDeadlines} />}
        />
        <Route path="privacy" element={<PrivacyPage onDeleteAll={deleteAll} />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;
