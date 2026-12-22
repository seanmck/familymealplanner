/* The Railway project. After editing, run `railway config plan`, read it, then `railway config apply`.
 *
 * Anything left out of `resources` is DELETED on apply, the database included. Check that the plan
 * names the project familytable. Variables, and so secrets, are set in Railway and not here. */
import { defineRailway, github, postgres, project, service } from "railway/iac";

export default defineRailway(() => {
  const Postgres = postgres("Postgres", { region: "us-west2", volume: { alerts: { usage: { "100": {}, "80": {}, "95": {} } }, allowOnlineResize: true, backupSchedules: ["DAILY", "WEEKLY"], region: "us-west2", sizeMB: 50000 } });
  Postgres.deploy = { multiRegionConfig: { "us-west2": { numReplicas: 1 } } };
  Postgres.networking = { privateNetworkEndpoint: "postgres" };
  const familytable = service("familytable", {
    source: github("seanmck/familymealplanner", { branch: "main", checkSuites: false }),
    build: { buildEnvironment: "V3", builder: "RAILPACK" },
    start: "sh scripts/start.sh",
    healthcheck: "/api/health",
    healthcheckTimeout: 100,
    deploy: { restartPolicyType: "ON_FAILURE", restartPolicyMaxRetries: 3 },
    replicas: { "us-west2": 1 },
    domains: ["familytable.seanmckenna.app"],
  });

  return project("familytable", {
    variables: { managed: false },
    resources: [familytable, Postgres],
  });
});
