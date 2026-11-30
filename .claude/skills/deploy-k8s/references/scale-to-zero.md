# Scale to zero: procedure and rules

Detail moved out of `SKILL.md`. Read after the user picked a mode.

## Fixed zero

- **Values.** Every chart workload reads replica count from values: `replicas` for app, `<component>.replicas` for each database or cache (e.g. `postgres.replicas`). Never hardcode replica count in template.
- **Switch.** Set values to `0` in `values-prod.yaml`. Keep `values.yaml` at `1`.
- **Not `kubectl scale`.** Next sync resets it; automated sync with `selfHeal` reverts at once. Change value in git.
- **Wake up.** Set values back to `1` in `values-prod.yaml`, push to `<branch>`, then sync: push `<name>-v*` tag or run workflow with `workflow_dispatch`.
- PVCs stay at zero replicas, data survives. Init containers (e.g. migrations) run on pod start, so not at zero. Traefik answers 503 while no pod runs.

## On demand (KEDA HTTP Add-on)

Templates: [templates.md](templates.md), section "Scale to zero on demand".

How it works: Ingress backend = `ExternalName` Service in app namespace, resolves to interceptor proxy in `keda`. `InterceptorRoute` names host, target Service, scaling metric. `ScaledObject` scales app Deployment between `minReplicas` (0) and `maxReplicas`. Interceptor holds first request while pod starts, shows cold-start page meanwhile.

1. Add `scaleToZero` block to `values.yaml` with `enabled: false`.
2. Add `templates/keda-proxy.yaml`, `templates/scaletozero.yaml` + `scaleToZero.enabled` branch in `templates/ingress.yaml`.
3. `ingress.enabled: true` + `ingress.host` required: `InterceptorRoute` matches on host.
4. Hand-off, besides Application manifest: user adds app namespace to cold-start page chart in cluster repo, upgrades that release. Without it, route falls back to KEDA plain placeholder.
5. First sync with `enabled: false`. Set `scaleToZero.enabled: true` in `values-prod.yaml` only after app works.
6. Verify (user runs): after cooldown `kubectl get deploy -n <name>` shows `0/0`. Request to hostname wakes it.

Rules:

- KEDA scales only app Deployment. Database, cache, other chart workloads keep running. Don't set those to `0` — app could not start.
- Init containers (migrations) run every wake. Cold start longer.
- Not fit: apps that must open instantly, apps with long-lived connections (SSE, websockets) never looking idle, apps other apps depend on (identity provider).
- Keep `replicas: 1` in values. KEDA overrides at runtime. Sync sets it to `1` again until cooldown passes, so every release wakes app. Keep automated sync off.
- Use `InterceptorRoute` + `ScaledObject`. Older `HTTPScaledObject` deprecated. API changes fast: tell user recheck HTTP Add-on docs when copying.

Record chosen mode in app `CLAUDE.md`, with how to wake or test it.
