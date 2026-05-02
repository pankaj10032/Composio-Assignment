function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function safeJson(value) {
  return JSON.stringify(value).replaceAll("<", "\\u003c");
}

function topResources(graph, toolkit, limit = 12) {
  const scores = new Map();

  for (const edge of graph.edges) {
    const resourceId = edge.type === "requires" ? edge.source : edge.target;
    if (!resourceId.startsWith("resource:")) {
      continue;
    }

    const current = scores.get(resourceId) ?? { requires: 0, produces: 0, total: 0 };
    if (edge.type === "requires") {
      current.requires += 1;
    }
    if (edge.type === "produces") {
      current.produces += 1;
    }
    current.total += 1;
    scores.set(resourceId, current);
  }

  return graph.nodes
    .filter((node) => node.type === "resource" && node.toolkit === toolkit)
    .map((node) => ({
      node,
      score: scores.get(node.id) ?? { requires: 0, produces: 0, total: 0 },
    }))
    .sort((left, right) => right.score.total - left.score.total || left.node.label.localeCompare(right.node.label))
    .slice(0, limit);
}

export function renderSummaryMarkdown(graph) {
  const lines = [];
  lines.push("# Dependency Graph Summary");
  lines.push("");
  lines.push(`Generated: ${graph.summary.generatedAt}`);
  lines.push("");

  for (const [toolkit, details] of Object.entries(graph.summary.toolkits)) {
    lines.push(`## ${toolkit}`);
    lines.push("");
    lines.push(`- Tools: ${details.toolCount}`);
    lines.push(`- Triggers: ${details.triggerCount}`);
    lines.push(`- Resource nodes: ${details.resourceNodeCount}`);
    lines.push(`- Dependency edges: ${details.dependencyEdgeCount}`);
    lines.push(`- Derived tool-to-tool links: ${details.toolToToolLinkCount}`);
    lines.push("");
    lines.push("Top dependency hubs:");
    for (const entry of topResources(graph, toolkit, 8)) {
      lines.push(
        `- ${entry.node.label}: ${entry.score.produces} provider edges, ${entry.score.requires} consumer edges`
      );
    }
    lines.push("");
  }

  return `${lines.join("\n").trim()}\n`;
}

export function renderHtml(graph) {
  const browserGraph = {
    summary: graph.summary,
    nodes: graph.nodes,
    edges: graph.edges,
  };

  const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Composio Tool Dependency Graph</title>
    <style>
      :root {
        --bg: #f4efe6;
        --panel: #fffaf3;
        --ink: #1f2937;
        --muted: #6b7280;
        --line: #ded6ca;
        --google: #c96f29;
        --github: #1f4a73;
        --tool: #f7b267;
        --resource: #7ac0b3;
        --user: #d9c4a1;
      }

      * { box-sizing: border-box; }
      body {
        margin: 0;
        font-family: "IBM Plex Sans", "Avenir Next", "Segoe UI", sans-serif;
        color: var(--ink);
        background:
          radial-gradient(circle at top left, rgba(201, 111, 41, 0.12), transparent 28%),
          radial-gradient(circle at top right, rgba(31, 74, 115, 0.12), transparent 24%),
          linear-gradient(180deg, #f8f4ec, var(--bg));
      }

      header {
        padding: 28px 32px 18px;
        border-bottom: 1px solid var(--line);
      }

      h1, h2, h3, p { margin: 0; }
      h1 {
        font-size: 28px;
        letter-spacing: -0.03em;
      }

      header p {
        margin-top: 10px;
        max-width: 980px;
        color: var(--muted);
        line-height: 1.5;
      }

      .meta {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
        margin-top: 14px;
      }

      .pill {
        border: 1px solid var(--line);
        border-radius: 999px;
        padding: 8px 12px;
        background: rgba(255,255,255,0.72);
        font-size: 13px;
      }

      main {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 360px;
        gap: 18px;
        padding: 18px;
      }

      .panel {
        background: rgba(255, 250, 243, 0.9);
        border: 1px solid var(--line);
        border-radius: 18px;
        overflow: hidden;
      }

      .controls {
        padding: 14px 16px;
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 12px;
        border-bottom: 1px solid var(--line);
      }

      .control label {
        display: block;
        font-size: 12px;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--muted);
        margin-bottom: 6px;
      }

      select, input[type="search"], input[type="range"] {
        width: 100%;
      }

      select, input[type="search"] {
        border-radius: 12px;
        border: 1px solid var(--line);
        padding: 10px 12px;
        background: #fff;
        color: var(--ink);
      }

      .range-value {
        font-size: 12px;
        color: var(--muted);
        margin-top: 4px;
      }

      #graphWrap {
        overflow: auto;
        max-height: calc(100vh - 210px);
      }

      svg {
        display: block;
        width: 100%;
      }

      .edge {
        fill: none;
        stroke-linecap: round;
      }

      .edge.requires { stroke: rgba(31, 41, 55, 0.22); }
      .edge.produces { stroke: rgba(31, 41, 55, 0.36); }
      .edge.supplies { stroke: rgba(31, 41, 55, 0.18); stroke-dasharray: 5 6; }

      .node {
        cursor: pointer;
      }

      .node rect {
        rx: 12;
        ry: 12;
        stroke: rgba(31, 41, 55, 0.1);
      }

      .node.tool rect { fill: rgba(247, 178, 103, 0.9); }
      .node.resource rect { fill: rgba(122, 192, 179, 0.92); }
      .node.user rect { fill: rgba(217, 196, 161, 0.92); }

      .node text {
        font-size: 12px;
        pointer-events: none;
      }

      .node.dimmed { opacity: 0.18; }
      .node.active rect { stroke: #111827; stroke-width: 1.4; }
      .edge.dimmed { opacity: 0.08; }

      aside {
        padding: 18px;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .section {
        padding-bottom: 16px;
        border-bottom: 1px solid var(--line);
      }

      .section:last-child {
        border-bottom: 0;
        padding-bottom: 0;
      }

      .detail-list {
        margin: 10px 0 0;
        padding-left: 18px;
        color: var(--muted);
      }

      .summary-list {
        display: grid;
        gap: 8px;
        margin-top: 12px;
      }

      .summary-item {
        padding: 10px 12px;
        border-radius: 12px;
        background: rgba(255,255,255,0.65);
        border: 1px solid rgba(31, 41, 55, 0.06);
      }

      .legend {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
        margin-top: 10px;
        color: var(--muted);
        font-size: 12px;
      }

      .legend span::before {
        content: "";
        display: inline-block;
        width: 10px;
        height: 10px;
        border-radius: 999px;
        margin-right: 6px;
        vertical-align: middle;
      }

      .legend .tool::before { background: var(--tool); }
      .legend .resource::before { background: var(--resource); }
      .legend .user::before { background: var(--user); }

      @media (max-width: 1100px) {
        main {
          grid-template-columns: 1fr;
        }

        .controls {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        #graphWrap {
          max-height: none;
        }
      }

      @media (max-width: 700px) {
        header, main {
          padding-left: 14px;
          padding-right: 14px;
        }

        .controls {
          grid-template-columns: 1fr;
        }
      }
    </style>
  </head>
  <body>
    <header>
      <h1>Composio Dependency Graph</h1>
      <p>
        Resource nodes sit in the middle. Provider actions appear on the left, consumer actions on the right.
        The graph is built from the live toolkit docs for Google Super and GitHub, then enriched with resource and
        parent-entity inference so precursor actions are visible even when the docs only describe the required ID informally.
      </p>
      <div class="meta">
        <span class="pill">${escapeHtml(graph.summary.generatedAt)}</span>
        <span class="pill">${graph.summary.nodeCount} nodes</span>
        <span class="pill">${graph.summary.edgeCount} resource edges</span>
        <span class="pill">${graph.summary.toolLinkCount} derived tool-to-tool links</span>
      </div>
      <div class="legend">
        <span class="tool">Tool</span>
        <span class="resource">Resource / prerequisite</span>
        <span class="user">User input</span>
      </div>
    </header>

    <main>
      <section class="panel">
        <div class="controls">
          <div class="control">
            <label for="toolkit">Toolkit</label>
            <select id="toolkit">
              <option value="all">All</option>
              <option value="googlesuper">Google Super</option>
              <option value="github">GitHub</option>
            </select>
          </div>
          <div class="control">
            <label for="confidence">Min confidence</label>
            <input id="confidence" type="range" min="0.4" max="0.96" step="0.02" value="0.68" />
            <div class="range-value" id="confidenceValue"></div>
          </div>
          <div class="control">
            <label for="degree">Min node degree</label>
            <input id="degree" type="range" min="1" max="10" step="1" value="2" />
            <div class="range-value" id="degreeValue"></div>
          </div>
          <div class="control">
            <label for="search">Search</label>
            <input id="search" type="search" placeholder="Tool slug, name, or resource" />
          </div>
        </div>
        <div id="graphWrap">
          <svg id="graph" viewBox="0 0 1280 900" aria-label="Dependency graph"></svg>
        </div>
      </section>

      <aside class="panel">
        <div class="section">
          <h2>Selection</h2>
          <p id="selectionIntro" style="margin-top:10px;color:var(--muted);line-height:1.5;">
            Click a node to inspect why it is in the graph, what it needs, and which neighboring actions or resources it connects to.
          </p>
          <div id="selectionBody"></div>
        </div>
        <div class="section">
          <h2>Top Resource Hubs</h2>
          <div id="resourceSummary" class="summary-list"></div>
        </div>
      </aside>
    </main>

    <script id="graph-data" type="application/json">${safeJson(browserGraph)}</script>
    <script>
      const graph = JSON.parse(document.getElementById("graph-data").textContent);
      const svg = document.getElementById("graph");
      const toolkitSelect = document.getElementById("toolkit");
      const confidenceInput = document.getElementById("confidence");
      const confidenceValue = document.getElementById("confidenceValue");
      const degreeInput = document.getElementById("degree");
      const degreeValue = document.getElementById("degreeValue");
      const searchInput = document.getElementById("search");
      const selectionBody = document.getElementById("selectionBody");
      const resourceSummary = document.getElementById("resourceSummary");

      const nodeMap = new Map(graph.nodes.map((node) => [node.id, node]));
      let selectedId = null;

      function formatConfidence(value) {
        return Number(value).toFixed(2);
      }

      function updateRangeLabels() {
        confidenceValue.textContent = formatConfidence(confidenceInput.value);
        degreeValue.textContent = String(degreeInput.value);
      }

      function filteredState() {
        const toolkit = toolkitSelect.value;
        const minConfidence = Number(confidenceInput.value);
        const minDegree = Number(degreeInput.value);
        const search = searchInput.value.trim().toLowerCase();

        let nodes = graph.nodes.filter((node) => toolkit === "all" || node.toolkit === toolkit);
        let edges = graph.edges.filter((edge) => edge.confidence >= minConfidence);

        const nodeIds = new Set(nodes.map((node) => node.id));
        edges = edges.filter((edge) => nodeIds.has(edge.source) && nodeIds.has(edge.target));

        if (search) {
          const matching = new Set(nodes.filter((node) => node.searchableText.includes(search)).map((node) => node.id));
          const expanded = new Set(matching);
          for (const edge of edges) {
            if (matching.has(edge.source) || matching.has(edge.target)) {
              expanded.add(edge.source);
              expanded.add(edge.target);
            }
          }
          nodes = nodes.filter((node) => expanded.has(node.id));
          const visibleIds = new Set(nodes.map((node) => node.id));
          edges = edges.filter((edge) => visibleIds.has(edge.source) && visibleIds.has(edge.target));
        }

        const degree = new Map(nodes.map((node) => [node.id, 0]));
        for (const edge of edges) {
          degree.set(edge.source, (degree.get(edge.source) || 0) + 1);
          degree.set(edge.target, (degree.get(edge.target) || 0) + 1);
        }

        nodes = nodes.filter((node) => node.type === "user" || (degree.get(node.id) || 0) >= minDegree);
        const visibleIds = new Set(nodes.map((node) => node.id));
        edges = edges.filter((edge) => visibleIds.has(edge.source) && visibleIds.has(edge.target));

        return { nodes, edges, degree };
      }

      function resourceRanking(state) {
        const byResource = new Map();
        for (const edge of state.edges) {
          const resourceId = edge.type === "requires" ? edge.source : edge.target;
          if (!resourceId.startsWith("resource:")) {
            continue;
          }
          const current = byResource.get(resourceId) || { providers: 0, consumers: 0, total: 0 };
          if (edge.type === "requires") current.consumers += 1;
          if (edge.type === "produces") current.providers += 1;
          current.total += 1;
          byResource.set(resourceId, current);
        }
        return [...byResource.entries()]
          .map(([resourceId, score]) => ({ resourceId, node: nodeMap.get(resourceId), score }))
          .sort((a, b) => b.score.total - a.score.total || a.node.label.localeCompare(b.node.label));
      }

      function layout(state) {
        const resources = resourceRanking(state).map((entry) => entry.node);
        const resourceIndex = new Map(resources.map((node, index) => [node.id, index]));

        const providerCount = new Map();
        const consumerCount = new Map();
        const strongestResource = new Map();

        for (const node of state.nodes) {
          providerCount.set(node.id, 0);
          consumerCount.set(node.id, 0);
        }

        for (const edge of state.edges) {
          if (edge.type === "produces") {
            providerCount.set(edge.source, (providerCount.get(edge.source) || 0) + 1);
            const current = strongestResource.get(edge.source);
            if (!current || edge.confidence > current.confidence) {
              strongestResource.set(edge.source, { resourceId: edge.target, confidence: edge.confidence });
            }
          }
          if (edge.type === "requires") {
            consumerCount.set(edge.target, (consumerCount.get(edge.target) || 0) + 1);
            const current = strongestResource.get(edge.target);
            if (!current || edge.confidence > current.confidence) {
              strongestResource.set(edge.target, { resourceId: edge.source, confidence: edge.confidence });
            }
          }
        }

        const left = [];
        const right = [];
        const users = [];
        for (const node of state.nodes) {
          if (node.type === "resource") {
            continue;
          }
          if (node.type === "user") {
            users.push(node);
            continue;
          }
          const providers = providerCount.get(node.id) || 0;
          const consumers = consumerCount.get(node.id) || 0;
          if (providers >= consumers) {
            left.push(node);
          } else {
            right.push(node);
          }
        }

        const sortByAnchor = (nodes) =>
          nodes.sort((a, b) => {
            const aAnchor = strongestResource.get(a.id)?.resourceId;
            const bAnchor = strongestResource.get(b.id)?.resourceId;
            const aIndex = aAnchor ? resourceIndex.get(aAnchor) ?? 999 : 999;
            const bIndex = bAnchor ? resourceIndex.get(bAnchor) ?? 999 : 999;
            return aIndex - bIndex || a.label.localeCompare(b.label);
          });

        sortByAnchor(left);
        sortByAnchor(right);

        const nodeLayout = new Map();
        const width = 1280;
        const top = 60;
        const resourceGap = 70;
        const leftGap = 48;
        const rightGap = 48;
        const boxWidth = 210;
        const boxHeight = 28;

        resources.forEach((node, index) => {
          nodeLayout.set(node.id, {
            x: width / 2 - boxWidth / 2,
            y: top + index * resourceGap,
            width: boxWidth,
            height: boxHeight,
          });
        });

        users.forEach((node, index) => {
          nodeLayout.set(node.id, {
            x: width / 2 - boxWidth / 2,
            y: top + resources.length * resourceGap + 40 + index * 44,
            width: boxWidth,
            height: boxHeight,
          });
        });

        left.forEach((node, index) => {
          nodeLayout.set(node.id, {
            x: 70,
            y: top + index * leftGap,
            width: boxWidth,
            height: boxHeight,
          });
        });

        right.forEach((node, index) => {
          nodeLayout.set(node.id, {
            x: width - boxWidth - 70,
            y: top + index * rightGap,
            width: boxWidth,
            height: boxHeight,
          });
        });

        const totalHeight = Math.max(
          top + resources.length * resourceGap + users.length * 44 + 120,
          top + left.length * leftGap + 80,
          top + right.length * rightGap + 80
        );

        return { nodeLayout, totalHeight };
      }

      function renderSelection(state) {
        if (!selectedId || !nodeMap.has(selectedId)) {
          selectionBody.innerHTML = "";
          return;
        }

        const node = nodeMap.get(selectedId);
        const inbound = state.edges.filter((edge) => edge.target === selectedId);
        const outbound = state.edges.filter((edge) => edge.source === selectedId);

        const list = (items, mapper) => {
          if (!items.length) return "<p style='margin-top:10px;color:var(--muted);'>None in current filter.</p>";
          return "<ul class='detail-list'>" + items.map(mapper).join("") + "</ul>";
        };

        selectionBody.innerHTML = \`
          <div style="margin-top:14px;">
            <div class="pill" style="display:inline-flex;">\${node.toolkit}</div>
            <h3 style="margin-top:10px;">\${node.label}</h3>
            \${node.slug ? \`<p style="margin-top:8px;color:var(--muted);font-size:13px;">\${node.slug}</p>\` : ""}
            \${node.description ? \`<p style="margin-top:10px;line-height:1.55;color:var(--muted);">\${node.description}</p>\` : ""}
            <h3 style="margin-top:16px;font-size:14px;">Incoming</h3>
            \${list(inbound, (edge) => \`<li><strong>\${nodeMap.get(edge.source)?.label || edge.source}</strong> → \${edge.type} <span style="color:var(--muted)">(\${edge.confidence.toFixed(2)})</span></li>\`)}
            <h3 style="margin-top:14px;font-size:14px;">Outgoing</h3>
            \${list(outbound, (edge) => \`<li><strong>\${nodeMap.get(edge.target)?.label || edge.target}</strong> ← \${edge.type} <span style="color:var(--muted)">(\${edge.confidence.toFixed(2)})</span></li>\`)}
          </div>
        \`;
      }

      function renderResourceSummary(state) {
        const top = resourceRanking(state).slice(0, 12);
        resourceSummary.innerHTML = top
          .map(
            (entry) => \`
              <div class="summary-item">
                <strong>\${entry.node.label}</strong>
                <div style="margin-top:6px;color:var(--muted);font-size:13px;">
                  \${entry.score.providers} providers, \${entry.score.consumers} consumers
                </div>
              </div>
            \`
          )
          .join("");
      }

      function pathFor(edge, nodeLayout) {
        const source = nodeLayout.get(edge.source);
        const target = nodeLayout.get(edge.target);
        if (!source || !target) return "";

        const sx = source.x + source.width;
        const sy = source.y + source.height / 2;
        const tx = target.x;
        const ty = target.y + target.height / 2;

        if (edge.source.startsWith("resource:")) {
          const rsx = source.x;
          const rtx = target.x + target.width;
          return \`M \${rsx} \${sy} C \${rsx - 140} \${sy}, \${rtx + 140} \${ty}, \${rtx} \${ty}\`;
        }

        if (edge.source.startsWith("user:")) {
          const ux = source.x + source.width / 2;
          const tx2 = target.x + target.width / 2;
          return \`M \${ux} \${sy} C \${ux} \${sy + 80}, \${tx2} \${ty - 80}, \${tx2} \${ty}\`;
        }

        return \`M \${sx} \${sy} C \${sx + 140} \${sy}, \${tx - 140} \${ty}, \${tx} \${ty}\`;
      }

      function render() {
        updateRangeLabels();
        const state = filteredState();
        const { nodeLayout, totalHeight } = layout(state);
        svg.setAttribute("viewBox", \`0 0 1280 \${totalHeight}\`);

        const activeNeighborhood = new Set();
        if (selectedId) {
          activeNeighborhood.add(selectedId);
          for (const edge of state.edges) {
            if (edge.source === selectedId || edge.target === selectedId) {
              activeNeighborhood.add(edge.source);
              activeNeighborhood.add(edge.target);
            }
          }
        }

        const edgeMarkup = state.edges
          .map((edge) => {
            const dimmed = selectedId && !activeNeighborhood.has(edge.source) && !activeNeighborhood.has(edge.target);
            return \`<path class="edge \${edge.type} \${dimmed ? "dimmed" : ""}" d="\${pathFor(edge, nodeLayout)}" stroke-width="\${Math.max(1.2, edge.confidence * 3.4)}"></path>\`;
          })
          .join("");

        const nodeMarkup = state.nodes
          .map((node) => {
            const pos = nodeLayout.get(node.id);
            if (!pos) return "";
            const dimmed = selectedId && !activeNeighborhood.has(node.id);
            const active = selectedId === node.id;
            const textY = pos.y + 18;
            return \`
              <g class="node \${node.type} \${dimmed ? "dimmed" : ""} \${active ? "active" : ""}" data-node-id="\${node.id}">
                <rect x="\${pos.x}" y="\${pos.y}" width="\${pos.width}" height="\${pos.height}"></rect>
                <text x="\${pos.x + 10}" y="\${textY}">\${node.label.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")}</text>
              </g>
            \`;
          })
          .join("");

        svg.innerHTML = edgeMarkup + nodeMarkup;
        svg.querySelectorAll("[data-node-id]").forEach((element) => {
          element.addEventListener("click", () => {
            selectedId = element.getAttribute("data-node-id");
            render();
          });
        });

        renderSelection(state);
        renderResourceSummary(state);
      }

      toolkitSelect.addEventListener("change", () => {
        selectedId = null;
        render();
      });
      confidenceInput.addEventListener("input", render);
      degreeInput.addEventListener("input", render);
      searchInput.addEventListener("input", render);

      updateRangeLabels();
      render();
    </script>
  </body>
</html>`;

  return html;
}
