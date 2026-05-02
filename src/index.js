import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { loadToolkits } from "./lib/docs.js";
import { inferDependencyGraph } from "./lib/infer.js";
import { renderHtml, renderSummaryMarkdown } from "./lib/render.js";

const DEFAULT_TOOLKITS = ["googlesuper", "github"];

function parseArgs(argv) {
  const args = {
    artifactDir: path.resolve("artifacts"),
    refresh: false,
    localHtmlDir: null,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];

    if (token === "--refresh") {
      args.refresh = true;
      continue;
    }

    if (token === "--artifact-dir") {
      args.artifactDir = path.resolve(argv[index + 1]);
      index += 1;
      continue;
    }

    if (token === "--local-html-dir") {
      args.localHtmlDir = path.resolve(argv[index + 1]);
      index += 1;
      continue;
    }

    throw new Error(`Unknown argument: ${token}`);
  }

  return args;
}

function summarizeChecks(graph) {
  const toolMap = new Map(graph.nodes.filter((node) => node.type === "tool").map((node) => [node.slug, node]));
  const checks = [
    {
      label: "GitHub issue actions depend on repository context",
      pass: graph.edges.some(
        (edge) =>
          edge.source === "resource:github_repository" &&
          edge.target === "tool:GITHUB_CREATE_AN_ISSUE" &&
          edge.type === "requires"
      ),
    },
    {
      label: "Google contact / email lookup exists as an upstream path",
      pass: graph.edges.some(
        (edge) =>
          edge.target === "resource:contact_email" &&
          edge.source.startsWith("tool:GOOGLESUPER_") &&
          edge.type === "produces"
      ),
    },
    {
      label: "Issue comments derive from issue context",
      pass: graph.edges.some(
        (edge) =>
          edge.source === "resource:github_issue" &&
          edge.target.startsWith("tool:GITHUB_") &&
          edge.type === "requires"
      ),
    },
    {
      label: "At least one Gmail thread consumer was inferred",
      pass: graph.edges.some(
        (edge) =>
          edge.source === "resource:gmail_thread" &&
          edge.target.startsWith("tool:GOOGLESUPER_") &&
          edge.type === "requires"
      ),
    },
  ];

  const existingChecks = checks.filter((check) => check.pass);
  if (existingChecks.length < checks.length) {
    const failed = checks.filter((check) => !check.pass).map((check) => check.label);
    console.warn("Validation warnings:");
    for (const label of failed) {
      console.warn(`- ${label}`);
    }
  }

  const sample = [
    toolMap.get("GITHUB_CREATE_AN_ISSUE"),
    toolMap.get("GITHUB_CREATE_AN_ISSUE_COMMENT"),
    toolMap.get("GOOGLESUPER_SEND_EMAIL"),
    toolMap.get("GOOGLESUPER_CREATE_EMAIL_DRAFT"),
  ].filter(Boolean);

  return { checks, sample };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  await mkdir(args.artifactDir, { recursive: true });

  const toolkits = await loadToolkits(DEFAULT_TOOLKITS, {
    artifactDir: args.artifactDir,
    refresh: args.refresh,
    localHtmlDir: args.localHtmlDir,
  });

  const graph = inferDependencyGraph(toolkits);
  const validation = summarizeChecks(graph);

  const graphPath = path.join(args.artifactDir, "dependency-graph.json");
  const htmlPath = path.join(args.artifactDir, "dependency-graph.html");
  const summaryPath = path.join(args.artifactDir, "dependency-graph-summary.md");

  await writeFile(graphPath, JSON.stringify(graph, null, 2), "utf8");
  await writeFile(htmlPath, renderHtml(graph), "utf8");
  await writeFile(summaryPath, renderSummaryMarkdown(graph), "utf8");

  const relative = (filePath) => path.relative(process.cwd(), filePath) || filePath;

  console.log(`Wrote ${relative(graphPath)}`);
  console.log(`Wrote ${relative(htmlPath)}`);
  console.log(`Wrote ${relative(summaryPath)}`);
  console.log("");
  console.log("Toolkit summary:");
  for (const [toolkit, details] of Object.entries(graph.summary.toolkits)) {
    console.log(
      `- ${toolkit}: ${details.toolCount} tools, ${details.resourceNodeCount} resource nodes, ${details.dependencyEdgeCount} edges`
    );
  }
  console.log("");
  console.log("Validation:");
  for (const check of validation.checks) {
    console.log(`- [${check.pass ? "x" : " "}] ${check.label}`);
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.stack : error);
  process.exitCode = 1;
});
