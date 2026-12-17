import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import type { Plan } from "./types";
import { loadPlans, savePlans } from "./storage";
import { sampleNutrition, sampleWorkout } from "./samples";
import { useAuth } from "./auth";
import { api } from "./api";

/* ============================================================
   The plan store, two modes:

   - guest: plans live in localStorage exactly as before.
   - signed in: the server is the source of truth. Plans are
     fetched on sign-in, every write goes to the API, and the
     local cache mirrors what the server returned so the UI
     stays synchronous.

   Pages keep using the same interface either way.
   ============================================================ */

interface Store {
  plans: Plan[];
  get: (id: string) => Plan | undefined;
  /** Returns the saved plan (with its server id when applicable). */
  upsert: (plan: Plan) => Promise<Plan | undefined>;
  remove: (id: string) => Promise<void>;
  duplicate: (id: string) => Plan | undefined;
  loadSamples: () => void;
  /** Publishes through the server; resolves with the plan carrying
   *  its server share link, or null on failure. */
  publish: (plan: Plan) => Promise<Plan | null>;
}

const Ctx = createContext<Store | null>(null);

const GUEST_SEED_KEY = "gymino.seeded.v1";

/** Guest plans, seeded once with the samples on very first run. */
const guestInitial = (): Plan[] => {
  const stored = loadPlans();
  if (stored.length > 0) return stored;
  try {
    if (localStorage.getItem(GUEST_SEED_KEY)) return stored;
  } catch {
    /* private mode — just seed in memory */
  }
  const seeded = [sampleWorkout(), sampleNutrition()];
  savePlans(seeded);
  try {
    localStorage.setItem(GUEST_SEED_KEY, "1");
  } catch {
    /* ignore */
  }
  return seeded;
};

/* client id → server id, module-level so StrictMode double-render
   can never drop it. Seeded from the guest-plan cache so it also
   survives a page opened directly on a plan route. */
const serverIds = new Map<string, number>();

const planServerId = (p: Plan): number | undefined =>
  (p as Plan & { __serverId?: number }).__serverId;

/* first-run seed: hydrate the id map from whatever is cached on the
   device (plans may carry __serverId from a previous session) */
try {
  const cached = loadPlans();
  cached.forEach((p) => {
    const sid = planServerId(p);
    if (sid) serverIds.set(p.id, sid);
  });
} catch {
  /* ignore malformed cache */
}

export function PlanStore({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [plans, setPlans] = useState<Plan[]>(guestInitial);
  const loadedFor = useRef<string | null>(null);

  /* signed in: pull the server plans once per session */
  useEffect(() => {
    if (!user) {
      if (loadedFor.current) {
        /* logged out again — go back to the local device plans and
           forget every server id mapping */
        loadedFor.current = null;
        serverIds.clear();
        setPlans(guestInitial());
      }
      return;
    }
    if (loadedFor.current === user.id) return;
    loadedFor.current = user.id;
    api
      .listPlans()
      .then((list) => {
        const mapped = list.map(
          (p) =>
            ({
              ...(p.data as unknown as Plan),
              __serverId: p.id,
              __shareUrl: p.shareUrl,
              __published: p.published,
            }) as Plan & {
              __serverId: number;
              __shareUrl: string | null;
              __published: boolean;
            },
        );
        mapped.forEach((p) => {
          const sid = planServerId(p);
          if (sid) serverIds.set(p.id, sid);
        });
        setPlans(mapped);
      })
      .catch(() => {
        /* offline or server down — keep the local cache visible */
      });
  }, [user]);

  const store = useMemo<Store>(() => {
    const isServer = !!user;
    /* keep the id map in step with whatever is in state */
    plans.forEach((p) => {
      const sid = planServerId(p);
      if (sid) serverIds.set(p.id, sid);
    });

    const commitLocal = (next: Plan[]) => {
      setPlans(next);
      if (!isServer) savePlans(next);
    };

    return {
      plans,
      get: (id) => plans.find((p) => p.id === id),

      upsert: async (plan) => {
        const stamped = { ...plan, updatedAt: new Date().toISOString() };
        const exists =
          plans.some((p) => p.id === plan.id) ||
          serverIds.has(plan.id);
        const next = exists
          ? plans.map((p) => (p.id === plan.id ? stamped : p))
          : [stamped, ...plans];

        if (isServer) {
          const sid = serverIds.get(plan.id);
          try {
            const saved = sid
              ? await api.updatePlan(sid, stamped as unknown as Record<string, unknown>)
              : await api.createPlan(stamped as unknown as Record<string, unknown>);
            serverIds.set(plan.id, saved.id);
            const merged = {
              ...stamped,
              __serverId: saved.id,
              __shareUrl: saved.shareUrl,
              __published: saved.published,
            };
            commitLocal(next.map((p) => (p.id === plan.id ? merged : p)));
            return merged;
          } catch {
            /* server failed — keep the local copy so work is not lost */
          }
        }
        commitLocal(next);
        return stamped;
      },

      remove: async (id) => {
        const next = plans.filter((p) => p.id !== id);
        if (isServer) {
          const sid = serverIds.get(id);
          if (sid) {
            try {
              await api.deletePlan(sid);
            } catch {
              /* ignore — local removal still applies */
            }
          }
        }
        commitLocal(next);
      },

      duplicate: (id) => {
        const src = plans.find((p) => p.id === id);
        if (!src) return undefined;
        const copy = {
          ...src,
          id: Math.random().toString(36).slice(2, 10),
          title: `${src.title} — رونوشت`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        } as Plan;
        commitLocal([copy, ...plans]);
        return copy;
      },

      loadSamples: () => {
        const samples = [sampleWorkout(), sampleNutrition()];
        commitLocal([...samples, ...plans]);
        /* signed in: push the samples to the server right away so
           they get real ids and short share links like any plan */
        if (isServer) {
          samples.forEach((sample) => {
            void api
              .createPlan(sample as unknown as Record<string, unknown>)
              .then((saved) => {
                serverIds.set(sample.id, saved.id);
                setPlans((cur) =>
                  cur.map((p) =>
                    p.id === sample.id
                      ? ({
                          ...p,
                          __serverId: saved.id,
                          __shareUrl: saved.shareUrl,
                          __published: saved.published,
                        } as unknown as Plan)
                      : p,
                  ),
                );
              })
              .catch(() => undefined);
          });
        }
      },

      publish: async (plan) => {
        if (!isServer) return null;
        /* resolve the server id from every source we have: the id
           map, the plan object itself, or a fresh server lookup by
           the client id stored in data.id */
        let sid = serverIds.get(plan.id) ?? planServerId(plan);
        if (!sid) {
          try {
            const list = await api.listPlans();
            const match = list.find(
              (p) =>
                (p.data as { id?: string }).id ===
                (plan as { id?: string }).id,
            );
            if (match) {
              serverIds.set(plan.id, match.id);
              sid = match.id;
            }
          } catch {
            /* fall through to create */
          }
        }
        if (!sid) {
          /* the plan never reached the server — push it first so the
             share link is the short token form, not the hash form */
          try {
            const created = await api.createPlan(
              plan as unknown as Record<string, unknown>,
            );
            serverIds.set(plan.id, created.id);
            sid = created.id;
          } catch (e) {
            /* hard blocker: publish can't work, tell the user why */
            throw new Error(
              `اتصال به سرور برقرار نشد؛ لینک انتشار ساخته نشد. (${
                e instanceof Error ? e.message : "خطا"
              })`,
            );
          }
        }
        try {
          /* make sure the latest edits are on the server first */
          let saved = await api.updatePlan(sid, plan as unknown as Record<string, unknown>);
          /* make sure it is published (idempotent, not a toggle):
             the dialog must always show a live share link */
          if (!saved.published) saved = await api.publishPlan(sid);
          const merged = {
            ...plan,
            __serverId: saved.id,
            __shareUrl: saved.shareUrl,
            __published: saved.published,
          };
          serverIds.set(plan.id, saved.id);
          commitLocal(
            plans.map((p) => (p.id === plan.id ? (merged as Plan) : p)),
          );
          return merged as Plan;
        } catch (e) {
          throw new Error(
            `انتشار ممکن نشد. (${e instanceof Error ? e.message : "خطا"})`,
          );
        }
      },
    };
  }, [plans, user]);

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function usePlans(): Store {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("usePlans must be used inside PlanStore");
  return ctx;
}
