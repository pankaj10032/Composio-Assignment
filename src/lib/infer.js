const DISCOVERY_VERBS = new Set(["LIST", "SEARCH", "FIND", "LOOKUP", "QUERY", "BROWSE"]);
const CREATION_VERBS = new Set(["CREATE", "COPY", "FORK", "OPEN", "UPLOAD"]);
const READ_VERBS = new Set(["GET", "FETCH", "READ", "CHECK", "VIEW", "DOWNLOAD", "COMPARE"]);
const MUTATION_VERBS = new Set([
  "ADD",
  "REMOVE",
  "DELETE",
  "UPDATE",
  "EDIT",
  "PATCH",
  "SET",
  "MERGE",
  "REQUEST",
  "APPROVE",
  "DISMISS",
  "MARK",
  "MOVE",
  "SEND",
  "REPLY",
  "FORWARD",
  "SYNC",
  "ABORT",
  "ACCEPT",
  "CLOSE",
  "REOPEN",
  "ENABLE",
  "DISABLE",
  "LOCK",
  "UNLOCK",
  "STAR",
  "UNSTAR",
]);

const TOOLKIT_USER_NODE = {
  googlesuper: {
    id: "user:googlesuper",
    label: "User / Workspace Context",
  },
  github: {
    id: "user:github",
    label: "User / Repo Context",
  },
};

const RESOURCE_RULES = [
  {
    id: "google_drive_reply",
    toolkit: "googlesuper",
    label: "Drive reply",
    aliases: ["reply_id"],
    phrases: [/drive reply/i, /\breply\b/i],
    requiresDomain: [/drive/i, /google drive/i],
    parent: "google_drive_comment",
  },
  {
    id: "google_drive_comment",
    toolkit: "googlesuper",
    label: "Drive comment",
    aliases: ["comment_id"],
    phrases: [/drive comment/i, /\bcomment\b/i],
    requiresDomain: [/drive/i, /google drive/i],
    parent: "google_drive_file",
  },
  {
    id: "gmail_thread",
    toolkit: "googlesuper",
    label: "Gmail thread",
    aliases: ["thread_id"],
    phrases: [/gmail thread/i, /\bthread\b/i, /\bconversation\b/i],
    requiresDomain: [/gmail/i, /email/i, /draft/i],
  },
  {
    id: "gmail_message",
    toolkit: "googlesuper",
    label: "Gmail message",
    aliases: ["message_id"],
    phrases: [/gmail message/i, /\bmessage\b/i, /\bemail\b/i],
    requiresDomain: [/gmail/i, /email/i, /label/i, /draft/i, /thread/i],
    parent: "gmail_thread",
  },
  {
    id: "gmail_draft",
    toolkit: "googlesuper",
    label: "Gmail draft",
    aliases: ["draft_id"],
    phrases: [/\bdraft\b/i],
    requiresDomain: [/gmail/i, /email/i, /thread/i],
  },
  {
    id: "gmail_label",
    toolkit: "googlesuper",
    label: "Gmail label",
    aliases: ["label_id", "label_ids"],
    phrases: [/gmail label/i, /\blabel\b/i],
    requiresDomain: [/gmail/i, /email/i, /message/i],
  },
  {
    id: "contact_email",
    toolkit: "googlesuper",
    label: "Email address",
    aliases: ["email", "email_address", "recipient_email"],
    phrases: [/email address/i, /\brecipient email\b/i],
    userSeed: true,
  },
  {
    id: "google_contact",
    toolkit: "googlesuper",
    label: "Google contact",
    aliases: ["contact_id", "person_id", "person_resource_name", "resource_name"],
    phrases: [/\bcontact\b/i, /\bcontacts\b/i, /\bperson\b/i, /\bpeople\b/i],
    parent: null,
  },
  {
    id: "google_drive_folder",
    toolkit: "googlesuper",
    label: "Drive folder",
    aliases: ["folder_id", "parent_folder_id"],
    phrases: [/\bfolder\b/i],
    requiresDomain: [/drive/i, /google drive/i],
    parent: "google_drive_file",
  },
  {
    id: "google_drive_file",
    toolkit: "googlesuper",
    label: "Drive file",
    aliases: ["file_id"],
    phrases: [/google drive file/i, /\bfile\b/i],
    requiresDomain: [/drive/i, /google drive/i],
    userSeed: true,
  },
  {
    id: "google_calendar_acl_rule",
    toolkit: "googlesuper",
    label: "Calendar ACL rule",
    aliases: ["rule_id"],
    phrases: [/\bacl\b/i, /access control rule/i],
    requiresDomain: [/calendar/i],
    parent: "google_calendar",
  },
  {
    id: "google_calendar_event",
    toolkit: "googlesuper",
    label: "Calendar event",
    aliases: ["event_id"],
    phrases: [/\bcalendar event\b/i, /\bevent\b/i],
    requiresDomain: [/calendar/i, /meet/i],
    parent: "google_calendar",
  },
  {
    id: "google_calendar",
    toolkit: "googlesuper",
    label: "Calendar",
    aliases: ["calendar_id"],
    phrases: [/\bcalendar\b/i],
    userSeed: true,
  },
  {
    id: "google_sheet_table",
    toolkit: "googlesuper",
    label: "Sheets table",
    aliases: ["table_name"],
    phrases: [/\btable\b/i],
    requiresDomain: [/sheet/i, /spreadsheet/i],
    parent: "google_sheet_spreadsheet",
  },
  {
    id: "google_sheet_worksheet",
    toolkit: "googlesuper",
    label: "Worksheet / tab",
    aliases: ["sheet_name", "worksheet_name", "tab_name"],
    phrases: [/worksheet/i, /\bsheet\b/i, /\btab\b/i],
    requiresDomain: [/spreadsheet/i, /sheet/i],
    parent: "google_sheet_spreadsheet",
  },
  {
    id: "google_sheet_spreadsheet",
    toolkit: "googlesuper",
    label: "Spreadsheet",
    aliases: ["spreadsheet_id"],
    phrases: [/\bspreadsheet\b/i],
    userSeed: true,
  },
  {
    id: "google_doc_tab",
    toolkit: "googlesuper",
    label: "Docs tab",
    aliases: ["tab_id"],
    phrases: [/\bdoc tab\b/i, /\btab\b/i],
    requiresDomain: [/google docs/i, /\bdocs\b/i, /\bdocument\b/i],
    parent: "google_doc_document",
  },
  {
    id: "google_doc_document",
    toolkit: "googlesuper",
    label: "Document",
    aliases: ["document_id"],
    phrases: [/\bdocument\b/i, /google docs/i],
    requiresDomain: [/google docs/i, /\bdocs\b/i, /\bdocument\b/i],
    userSeed: true,
  },
  {
    id: "google_slide",
    toolkit: "googlesuper",
    label: "Slide",
    aliases: ["slide_id", "slide_object_id"],
    phrases: [/\bslide\b/i],
    requiresDomain: [/presentation/i],
    parent: "google_slide_presentation",
  },
  {
    id: "google_slide_presentation",
    toolkit: "googlesuper",
    label: "Presentation",
    aliases: ["presentation_id"],
    phrases: [/\bpresentation\b/i, /google slides/i],
    userSeed: true,
  },
  {
    id: "google_task",
    toolkit: "googlesuper",
    label: "Task",
    aliases: ["task_id"],
    phrases: [/\btask\b/i],
    requiresDomain: [/task list/i, /google tasks/i, /\btasklist\b/i],
    parent: "google_task_list",
  },
  {
    id: "google_task_list",
    toolkit: "googlesuper",
    label: "Task list",
    aliases: ["tasklist_id"],
    phrases: [/\btask list\b/i, /\btasklist\b/i],
    userSeed: true,
  },
  {
    id: "google_form",
    toolkit: "googlesuper",
    label: "Google Form",
    aliases: ["form_id"],
    phrases: [/\bform\b/i, /google forms/i],
    userSeed: true,
  },
  {
    id: "google_ads_customer",
    toolkit: "googlesuper",
    label: "Ads customer",
    aliases: ["customer_id"],
    phrases: [/customer list/i, /google ads/i, /\bcustomer\b/i],
    requiresDomain: [/ads/i],
    userSeed: true,
  },
  {
    id: "google_analytics_property",
    toolkit: "googlesuper",
    label: "Analytics property",
    aliases: ["property_id", "account_id"],
    phrases: [/analytics property/i, /\bproperty\b/i, /\baccount\b/i],
    requiresDomain: [/analytics/i],
    userSeed: true,
  },
  {
    id: "google_keep_note",
    toolkit: "googlesuper",
    label: "Keep note",
    aliases: ["note_id"],
    phrases: [/google keep/i, /\bnote\b/i],
    requiresDomain: [/keep/i],
    userSeed: true,
  },
  {
    id: "github_review_comment",
    toolkit: "github",
    label: "Pull request review comment",
    aliases: ["comment_id", "review_comment_id"],
    phrases: [/review comment/i],
    requiresDomain: [/review/i, /pull request/i, /\bpr\b/i],
    parent: "github_review",
  },
  {
    id: "github_review",
    toolkit: "github",
    label: "Pull request review",
    aliases: ["review_id"],
    phrases: [/\breview\b/i],
    requiresDomain: [/pull request/i, /\bpr\b/i],
    parent: "github_pull_request",
  },
  {
    id: "github_issue_comment",
    toolkit: "github",
    label: "Issue comment",
    aliases: ["comment_id"],
    phrases: [/issue comment/i],
    requiresDomain: [/issue/i],
    parent: "github_issue",
  },
  {
    id: "github_discussion_comment",
    toolkit: "github",
    label: "Discussion comment",
    aliases: ["comment_id"],
    phrases: [/discussion comment/i],
    requiresDomain: [/discussion/i],
    parent: "github_discussion",
  },
  {
    id: "github_release_asset",
    toolkit: "github",
    label: "Release asset",
    aliases: ["asset_id"],
    phrases: [/release asset/i, /\basset\b/i],
    requiresDomain: [/release/i],
    parent: "github_release",
  },
  {
    id: "github_workflow_run",
    toolkit: "github",
    label: "Workflow run",
    aliases: ["run_id"],
    phrases: [/workflow run/i, /\brun\b/i],
    requiresDomain: [/workflow/i, /actions/i],
    parent: "github_workflow",
  },
  {
    id: "github_artifact",
    toolkit: "github",
    label: "Workflow artifact",
    aliases: ["artifact_id"],
    phrases: [/\bartifact\b/i],
    requiresDomain: [/workflow/i, /actions/i],
    parent: "github_workflow_run",
  },
  {
    id: "github_project_item",
    toolkit: "github",
    label: "Project item",
    aliases: ["item_id", "project_item_id"],
    phrases: [/project item/i],
    parent: "github_project",
  },
  {
    id: "github_project_field",
    toolkit: "github",
    label: "Project field",
    aliases: ["field_id", "project_field_id"],
    phrases: [/project field/i],
    parent: "github_project",
  },
  {
    id: "github_pull_request",
    toolkit: "github",
    label: "Pull request",
    aliases: ["pull_number", "pull_request_number"],
    phrases: [/pull request/i, /\bpr\b/i],
    parent: "github_repository",
  },
  {
    id: "github_issue",
    toolkit: "github",
    label: "Issue",
    aliases: ["issue_number"],
    phrases: [/\bissue\b/i, /\bsub-issue\b/i],
    parent: "github_repository",
  },
  {
    id: "github_milestone",
    toolkit: "github",
    label: "Milestone",
    aliases: ["milestone_number", "milestone_id"],
    phrases: [/\bmilestone\b/i],
    parent: "github_repository",
  },
  {
    id: "github_release",
    toolkit: "github",
    label: "Release",
    aliases: ["release_id"],
    phrases: [/\brelease\b/i],
    parent: "github_repository",
  },
  {
    id: "github_workflow",
    toolkit: "github",
    label: "Workflow",
    aliases: ["workflow_id"],
    phrases: [/\bworkflow\b/i, /github actions/i],
    parent: "github_repository",
  },
  {
    id: "github_deployment",
    toolkit: "github",
    label: "Deployment",
    aliases: ["deployment_id"],
    phrases: [/\bdeployment\b/i],
    parent: "github_repository",
  },
  {
    id: "github_environment",
    toolkit: "github",
    label: "Environment",
    aliases: ["environment_name"],
    phrases: [/\benvironment\b/i],
    parent: "github_repository",
  },
  {
    id: "github_branch",
    toolkit: "github",
    label: "Branch",
    aliases: ["branch", "branch_name"],
    phrases: [/\bbranch\b/i],
    parent: "github_repository",
  },
  {
    id: "github_commit",
    toolkit: "github",
    label: "Commit",
    aliases: ["sha", "commit_sha", "commit_id"],
    phrases: [/\bcommit\b/i, /\bsha\b/i],
    parent: "github_repository",
  },
  {
    id: "github_project",
    toolkit: "github",
    label: "Project",
    aliases: ["project_id", "project_number"],
    phrases: [/\bproject\b/i],
    userSeed: true,
  },
  {
    id: "github_team",
    toolkit: "github",
    label: "Team",
    aliases: ["team_slug", "team_id"],
    phrases: [/\bteam\b/i],
    parent: "github_organization",
  },
  {
    id: "github_organization",
    toolkit: "github",
    label: "Organization",
    aliases: ["org"],
    phrases: [/\borganization\b/i, /\borg\b/i],
    userSeed: true,
  },
  {
    id: "github_user",
    toolkit: "github",
    label: "GitHub user",
    aliases: ["username", "login", "assignee"],
    phrases: [/authenticated user/i, /\bassignee\b/i, /\blogin\b/i, /specific user/i],
    userSeed: true,
  },
  {
    id: "github_secret",
    toolkit: "github",
    label: "Secret",
    aliases: ["secret_name"],
    phrases: [/\bsecret\b/i],
    parent: "github_repository",
  },
  {
    id: "github_variable",
    toolkit: "github",
    label: "Variable",
    aliases: ["variable_name"],
    phrases: [/\bvariable\b/i],
    parent: "github_repository",
  },
  {
    id: "github_runner",
    toolkit: "github",
    label: "Runner",
    aliases: ["runner_id"],
    phrases: [/\brunner\b/i],
    parent: "github_repository",
  },
  {
    id: "github_discussion",
    toolkit: "github",
    label: "Discussion",
    aliases: ["discussion_number"],
    phrases: [/\bdiscussion\b/i],
    parent: "github_repository",
  },
  {
    id: "github_gist",
    toolkit: "github",
    label: "Gist",
    aliases: ["gist_id"],
    phrases: [/\bgist\b/i],
    userSeed: true,
  },
  {
    id: "github_hook",
    toolkit: "github",
    label: "Webhook",
    aliases: ["hook_id"],
    phrases: [/webhook/i, /\bhook\b/i],
    parent: "github_repository",
  },
  {
    id: "github_code_scanning_alert",
    toolkit: "github",
    label: "Code scanning alert",
    aliases: ["alert_number"],
    phrases: [/code scanning alert/i, /\balert\b/i],
    requiresDomain: [/code scanning/i, /security/i],
    parent: "github_repository",
  },
  {
    id: "github_repository",
    toolkit: "github",
    label: "Repository",
    aliases: ["owner", "repo", "repository", "repository_id"],
    phrases: [/\brepository\b/i, /\brepo\b/i],
    userSeed: true,
  },
];

const RESOURCE_RULES_BY_TOOLKIT = groupBy(RESOURCE_RULES, (rule) => rule.toolkit);
const RESOURCE_RULES_BY_ID = Object.fromEntries(RESOURCE_RULES.map((rule) => [rule.id, rule]));

function groupBy(items, getKey) {
  const grouped = {};
  for (const item of items) {
    const key = getKey(item);
    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(item);
  }
  return grouped;
}

function normalizeWhitespace(value) {
  return value.replace(/\s+/g, " ").trim();
}

function compact(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function firstVerb(tool) {
  const suffix = tool.slug.replace(/^[A-Z0-9]+_/, "");
  const [verb] = suffix.split("_");
  return verb || "UNKNOWN";
}

function matchRule(rule, text, explicitAliases) {
  let score = 0;
  const reasons = [];

  for (const alias of rule.aliases ?? []) {
    if (explicitAliases.has(alias)) {
      score += 100;
      reasons.push(`explicit parameter \`${alias}\``);
    }
  }

  for (const phrase of rule.phrases ?? []) {
    if (phrase.test(text)) {
      score += 20;
      reasons.push(`matches ${phrase}`);
      break;
    }
  }

  if (rule.requiresDomain?.length) {
    const domainMatched = rule.requiresDomain.some((pattern) => pattern.test(text));
    if (score > 0 && !domainMatched) {
      return null;
    }
    if (domainMatched) {
      score += 8;
    }
  }

  return score > 0 ? { rule, score, reasons } : null;
}

function extractBacktickIdentifiers(description) {
  const seen = new Set();
  const matches = [];
  const re = /[`'"]([a-z0-9_]+)[`'"]/gi;

  for (const match of description.matchAll(re)) {
    const identifier = match[1].toLowerCase();
    if (seen.has(`${identifier}:${match.index ?? 0}`)) {
      continue;
    }
    seen.add(`${identifier}:${match.index ?? 0}`);
    matches.push({
      identifier,
      index: match.index ?? 0,
    });
  }

  return matches;
}

function classifyExplicitIdentifier(description, identifierMatch) {
  const start = Math.max(0, identifierMatch.index - 70);
  const end = Math.min(description.length, identifierMatch.index + identifierMatch.identifier.length + 70);
  const window = description.slice(start, end).toLowerCase();

  if (/(returns?|produces?|receives a new|creates? a new|resulting|new )/.test(window)) {
    return "produce";
  }

  if (/(requires?|must use|must provide|provide|ensure|leave .* empty|when .* provided|use .* to get)/.test(window)) {
    return "consume";
  }

  return "mention";
}

function resolveMatchedResources(tool, toolkit) {
  const text = normalizeWhitespace(`${tool.slug} ${tool.name} ${tool.description}`).toLowerCase();
  const explicitIdentifiers = extractBacktickIdentifiers(tool.description);
  const explicitAliases = new Set(explicitIdentifiers.map((item) => item.identifier));
  const matches = [];

  for (const rule of RESOURCE_RULES_BY_TOOLKIT[toolkit] ?? []) {
    const match = matchRule(rule, text, explicitAliases);
    if (match) {
      matches.push(match);
    }
  }

  matches.sort((left, right) => right.score - left.score);
  return {
    matches,
    explicitIdentifiers: explicitIdentifiers.map((item) => ({
      ...item,
      classification: classifyExplicitIdentifier(tool.description, item),
    })),
  };
}

function addReasonedEdge(edgeMap, edge) {
  const key = `${edge.source}->${edge.target}->${edge.type}`;
  const existing = edgeMap.get(key);

  if (!existing) {
    edgeMap.set(key, {
      ...edge,
      reasons: [...new Set(edge.reasons ?? [])],
    });
    return;
  }

  existing.confidence = Math.max(existing.confidence, edge.confidence);
  existing.reasons = [...new Set([...existing.reasons, ...(edge.reasons ?? [])])];
}

function gatherAncestors(resourceId) {
  const ancestors = [];
  let current = RESOURCE_RULES_BY_ID[resourceId]?.parent;

  while (current) {
    ancestors.push(current);
    current = RESOURCE_RULES_BY_ID[current]?.parent;
  }

  return ancestors;
}

function isProviderVerb(verb) {
  return DISCOVERY_VERBS.has(verb) || CREATION_VERBS.has(verb);
}

function isConsumerVerb(verb) {
  return READ_VERBS.has(verb) || MUTATION_VERBS.has(verb);
}

function choosePrimaryResource(matches) {
  return matches[0]?.rule?.id ?? null;
}

function addExplicitEdges(toolNodeId, toolkit, explicitIdentifiers, resourceMatchByAlias, edgeMap) {
  for (const identifier of explicitIdentifiers) {
    const matchedResources = resourceMatchByAlias.get(identifier.identifier) ?? [];
    for (const resourceId of matchedResources) {
      const resourceNodeId = `resource:${resourceId}`;
      const label = `explicit parameter \`${identifier.identifier}\``;

      if (identifier.classification === "produce") {
        addReasonedEdge(edgeMap, {
          source: toolNodeId,
          target: resourceNodeId,
          type: "produces",
          confidence: 0.96,
          reasons: [label],
        });
      } else {
        addReasonedEdge(edgeMap, {
          source: resourceNodeId,
          target: toolNodeId,
          type: "requires",
          confidence: identifier.classification === "consume" ? 0.96 : 0.82,
          reasons: [label],
        });
      }
    }
  }
}

function buildAliasIndex(toolkit) {
  const index = new Map();
  for (const rule of RESOURCE_RULES_BY_TOOLKIT[toolkit] ?? []) {
    for (const alias of rule.aliases ?? []) {
      const current = index.get(alias) ?? [];
      current.push(rule.id);
      index.set(alias, current);
    }
  }
  return index;
}

function inferToolEdges(tool, toolkit, edgeMap) {
  const toolNodeId = `tool:${tool.slug}`;
  const verb = firstVerb(tool);
  const searchText = normalizeWhitespace(`${tool.slug} ${tool.name} ${tool.description}`).toLowerCase();
  const { matches, explicitIdentifiers } = resolveMatchedResources(tool, toolkit);
  const aliasIndex = buildAliasIndex(toolkit);
  const primaryResource = choosePrimaryResource(matches);

  addExplicitEdges(toolNodeId, toolkit, explicitIdentifiers, aliasIndex, edgeMap);

  if (!primaryResource) {
    return;
  }

  const primaryNodeId = `resource:${primaryResource}`;
  const primaryRule = RESOURCE_RULES_BY_ID[primaryResource];
  const reason = [`primary resource inferred from ${tool.name}`];
  const alreadyRequiresPrimary = [...edgeMap.values()].some(
    (edge) => edge.source === primaryNodeId && edge.target === toolNodeId && edge.type === "requires"
  );
  const alreadyProducesPrimary = [...edgeMap.values()].some(
    (edge) => edge.source === toolNodeId && edge.target === primaryNodeId && edge.type === "produces"
  );

  if (isProviderVerb(verb) && !alreadyProducesPrimary) {
    addReasonedEdge(edgeMap, {
      source: toolNodeId,
      target: primaryNodeId,
      type: "produces",
      confidence: DISCOVERY_VERBS.has(verb) ? 0.9 : 0.86,
      reasons: reason,
    });
  }

  if (
    primaryResource === "google_contact" &&
    (isProviderVerb(verb) || (verb === "GET" && /\bcontacts\b|\bpeople\b/.test(searchText)))
  ) {
    addReasonedEdge(edgeMap, {
      source: toolNodeId,
      target: "resource:contact_email",
      type: "produces",
      confidence: 0.84,
      reasons: ["contact discovery actions can satisfy email-address requirements"],
    });
  }

  if (isConsumerVerb(verb) && !alreadyRequiresPrimary) {
    addReasonedEdge(edgeMap, {
      source: primaryNodeId,
      target: toolNodeId,
      type: "requires",
      confidence: READ_VERBS.has(verb) ? 0.74 : 0.88,
      reasons: reason,
    });
  }

  const ancestors = gatherAncestors(primaryResource);
  for (const ancestor of ancestors) {
    addReasonedEdge(edgeMap, {
      source: `resource:${ancestor}`,
      target: toolNodeId,
      type: "requires",
      confidence: 0.78,
      reasons: [`${primaryRule.label} is nested under ${RESOURCE_RULES_BY_ID[ancestor].label}`],
    });
  }

  for (const match of matches.slice(1, 6)) {
    const resourceId = match.rule.id;
    if (resourceId === primaryResource || ancestors.includes(resourceId)) {
      continue;
    }

    const hasExplicitReason = match.reasons.some((item) => item.startsWith("explicit parameter"));
    if (!hasExplicitReason && match.score < 35) {
      continue;
    }

    addReasonedEdge(edgeMap, {
      source: `resource:${resourceId}`,
      target: toolNodeId,
      type: "requires",
      confidence: Math.min(0.84, 0.52 + match.score / 150),
      reasons: match.reasons,
    });
  }
}

function buildNodes(toolkits) {
  const nodes = [];

  for (const [toolkit, payload] of Object.entries(toolkits)) {
    nodes.push({
      id: TOOLKIT_USER_NODE[toolkit].id,
      toolkit,
      type: "user",
      label: TOOLKIT_USER_NODE[toolkit].label,
      searchableText: TOOLKIT_USER_NODE[toolkit].label.toLowerCase(),
    });

    for (const rule of RESOURCE_RULES_BY_TOOLKIT[toolkit] ?? []) {
      nodes.push({
        id: `resource:${rule.id}`,
        toolkit,
        type: "resource",
        label: rule.label,
        resourceId: rule.id,
        parentResourceId: rule.parent ?? null,
        searchableText: `${rule.label} ${(rule.aliases ?? []).join(" ")}`.toLowerCase(),
      });
    }

    for (const tool of payload.tools) {
      nodes.push({
        id: `tool:${tool.slug}`,
        toolkit,
        type: "tool",
        label: tool.name,
        slug: tool.slug,
        description: tool.description,
        searchableText: `${tool.slug} ${tool.name} ${tool.description}`.toLowerCase(),
      });
    }
  }

  return nodes;
}

function seedUserInputEdges(edgeMap) {
  for (const rule of RESOURCE_RULES) {
    if (!rule.userSeed) {
      continue;
    }

    const nodeId = `resource:${rule.id}`;
    const hasProducer = [...edgeMap.values()].some(
      (edge) => edge.source.startsWith("tool:") && edge.target === nodeId && edge.type === "produces"
    );

    if (hasProducer && !["github_repository", "contact_email"].includes(rule.id)) {
      continue;
    }

    addReasonedEdge(edgeMap, {
      source: TOOLKIT_USER_NODE[rule.toolkit].id,
      target: nodeId,
      type: "supplies",
      confidence: hasProducer ? 0.45 : 0.92,
      reasons: hasProducer
        ? ["user can provide this context directly even though discovery actions exist"]
        : ["no strong provider action was inferred inside the toolkit"],
    });
  }
}

function enrichToolMetadata(nodes, edges) {
  const byId = new Map(nodes.map((node) => [node.id, node]));

  for (const node of nodes) {
    if (node.type !== "tool") {
      continue;
    }

    const requires = [];
    const produces = [];

    for (const edge of edges) {
      if (edge.target === node.id && edge.type === "requires") {
        requires.push({
          resourceId: edge.source.replace("resource:", ""),
          label: byId.get(edge.source)?.label ?? edge.source,
          confidence: edge.confidence,
        });
      }

      if (edge.source === node.id && edge.type === "produces") {
        produces.push({
          resourceId: edge.target.replace("resource:", ""),
          label: byId.get(edge.target)?.label ?? edge.target,
          confidence: edge.confidence,
        });
      }
    }

    node.requires = dedupeObjects(requires, (item) => item.resourceId);
    node.produces = dedupeObjects(produces, (item) => item.resourceId);
  }
}

function dedupeObjects(items, keyFn) {
  const seen = new Map();
  for (const item of items) {
    const key = keyFn(item);
    const existing = seen.get(key);
    if (!existing || item.confidence > existing.confidence) {
      seen.set(key, item);
    }
  }
  return [...seen.values()].sort((left, right) => right.confidence - left.confidence);
}

function buildToolLinks(edges) {
  const providersByResource = new Map();
  const consumersByResource = new Map();

  for (const edge of edges) {
    if (edge.type === "produces" && edge.source.startsWith("tool:")) {
      const current = providersByResource.get(edge.target) ?? [];
      current.push(edge);
      providersByResource.set(edge.target, current);
    }

    if (edge.type === "requires" && edge.target.startsWith("tool:")) {
      const current = consumersByResource.get(edge.source) ?? [];
      current.push(edge);
      consumersByResource.set(edge.source, current);
    }
  }

  const links = [];
  for (const [resourceId, providerEdges] of providersByResource.entries()) {
    const consumerEdges = consumersByResource.get(resourceId) ?? [];
    for (const provider of providerEdges) {
      for (const consumer of consumerEdges) {
        if (provider.source === consumer.target) {
          continue;
        }

        links.push({
          sourceToolId: provider.source,
          targetToolId: consumer.target,
          viaResourceId: resourceId,
          confidence: Number(((provider.confidence + consumer.confidence) / 2).toFixed(2)),
        });
      }
    }
  }

  return links.sort((left, right) => right.confidence - left.confidence);
}

function buildSummary(nodes, edges, toolLinks, toolkits) {
  const toolkitSummary = {};

  for (const [toolkit, payload] of Object.entries(toolkits)) {
    const toolkitNodes = nodes.filter((node) => node.toolkit === toolkit);
    const toolkitEdges = edges.filter((edge) => {
      const sourceToolkit = toolkitNodes.some((node) => node.id === edge.source);
      const targetToolkit = toolkitNodes.some((node) => node.id === edge.target);
      return sourceToolkit || targetToolkit;
    });

    toolkitSummary[toolkit] = {
      version: payload.version,
      toolCount: payload.tools.length,
      triggerCount: payload.triggers.length,
      resourceNodeCount: toolkitNodes.filter((node) => node.type === "resource").length,
      dependencyEdgeCount: toolkitEdges.length,
      toolToToolLinkCount: toolLinks.filter(
        (link) =>
          link.sourceToolId.startsWith("tool:") &&
          link.targetToolId.startsWith("tool:") &&
          toolkitNodes.some((node) => node.id === link.sourceToolId)
      ).length,
    };
  }

  return {
    generatedAt: new Date().toISOString(),
    nodeCount: nodes.length,
    edgeCount: edges.length,
    toolLinkCount: toolLinks.length,
    toolkits: toolkitSummary,
  };
}

export function inferDependencyGraph(toolkits) {
  const nodes = buildNodes(toolkits);
  const edgeMap = new Map();

  for (const [toolkit, payload] of Object.entries(toolkits)) {
    for (const tool of payload.tools) {
      inferToolEdges(tool, toolkit, edgeMap);
    }
  }

  seedUserInputEdges(edgeMap);

  const edges = [...edgeMap.values()].sort((left, right) => right.confidence - left.confidence);
  enrichToolMetadata(nodes, edges);
  const toolLinks = buildToolLinks(edges);
  const summary = buildSummary(nodes, edges, toolLinks, toolkits);

  return {
    summary,
    nodes,
    edges,
    toolLinks,
    resources: RESOURCE_RULES.map((rule) => ({
      id: rule.id,
      toolkit: rule.toolkit,
      label: rule.label,
      parent: rule.parent ?? null,
      aliases: rule.aliases ?? [],
      userSeed: Boolean(rule.userSeed),
    })),
  };
}
