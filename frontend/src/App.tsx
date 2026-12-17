import { useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { AuthProvider } from "./lib/auth";
import { PlanStore } from "./lib/store";
import Shell from "./components/Shell";
import Home from "./pages/Home";
import Library from "./pages/Library";
import WorkoutBuilder from "./pages/WorkoutBuilder";
import NutritionBuilder from "./pages/NutritionBuilder";
import PublicPlan from "./pages/PublicPlan";
import Landing from "./pages/Landing";
import Login from "./pages/Login";

/* Old links were hash-routed: /#/p/<payload> and /#/workouts.
   Keep them working — a published link that someone already sent
   must not die because the router changed. */
function RootRoute() {
  const location = useLocation();
  const navigate = useNavigate();
  const hash = location.hash;

  const isLegacyShare = hash.startsWith("#/p/");
  const legacyPath =
    hash.startsWith("#/") && !isLegacyShare
      ? hash.slice(2).replace(/^\/+/, "")
      : null;

  useEffect(() => {
    if (legacyPath) navigate(`/app/${legacyPath}`, { replace: true });
  }, [legacyPath, navigate]);

  if (isLegacyShare) return <PublicPlan />;
  return <Landing />;
}

export default function App() {
  return (
    <AuthProvider>
      <PlanStore>
        <BrowserRouter>
          <Routes>
            {/* public site */}
            <Route path="/" element={<RootRoute />} />
            <Route path="/login" element={<Login />} />

            {/* public plan — payload rides in the hash, or a token hits the server */}
            <Route path="/p" element={<PublicPlan />} />
            <Route path="/p/:token" element={<PublicPlan />} />

            {/* the workspace */}
            <Route path="/app" element={<Shell />}>
              <Route index element={<Home />} />
              <Route path="workouts" element={<Library kind="workout" />} />
              <Route path="workouts/new" element={<WorkoutBuilder />} />
              <Route path="workouts/:id" element={<WorkoutBuilder />} />
              <Route path="nutrition" element={<Library kind="nutrition" />} />
              <Route path="nutrition/new" element={<NutritionBuilder />} />
              <Route path="nutrition/:id" element={<NutritionBuilder />} />
              <Route path="*" element={<Navigate to="/app" replace />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </PlanStore>
    </AuthProvider>
  );
}
