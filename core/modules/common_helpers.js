/* Cue Deep Unveil - Shared High-Performance Helpers & Windowed UI Components */
function __isBoilerplateText(text) {
  if (!text || typeof text !== "string") return true;
  var t = text.trim();
  if (!t || t === "工作中" || t === "思考中" || t === "Working" || t === "Thinking" || t === "Cue 正在工作" || t === "已完成" || t === "Task completed") return true;
  if (t.indexOf("Cue 正在处理您的请求") !== -1 || t.indexOf("Cue 已完成当前任务") !== -1 || t.indexOf("准备好接收新请求或修改") !== -1) return true;
  if (t.startsWith("Cue 正在") && (t.endsWith("处理您的请求") || t.endsWith("工作"))) return true;
  return false;
}

function __getTurnKey(sessionId, userMsgId) {
  return "cue_live_" + (sessionId || "def") + "_" + (userMsgId || "0");
}

var __cueMaskCache = new Map();
function __maskSensitive(str) {
  if (!str || typeof str !== "string") return "";
  var cached = __cueMaskCache.get(str);
  if (cached !== undefined) return cached;

  var out = str;
  var hasColon = out.indexOf(":") !== -1;
  var hasEq = out.indexOf("=") !== -1;
  var hasSlash = out.indexOf("/") !== -1 || out.indexOf("\\") !== -1;
  var lower = null;

  if (out.indexOf("-----BEGIN") !== -1) {
    out = out.replace(/(-----BEGIN [A-Z0-9 ]*PRIVATE KEY[^-]*-----[\s\S]*?-----END [A-Z0-9 ]*PRIVATE KEY-----)/gi, "[REDACTED_PRIVATE_KEY]");
  }
  if (out.indexOf("sk-") !== -1) {
    out = out.replace(/(sk-(?:proj-|ant-)?[A-Za-z0-9_-]{16,})/g, function(m) { return m.slice(0, 6) + "****" + m.slice(-3); });
  }
  if (out.indexOf("github_pat_") !== -1 || out.indexOf("gh") !== -1 || out.indexOf("glpat-") !== -1) {
    out = out.replace(/(github_pat_[A-Za-z0-9_]{16,}|gh[pousr]_[A-Za-z0-9_]{16,}|glpat-[A-Za-z0-9_-]{16,})/g, function(m) { return m.slice(0, 4) + "****" + m.slice(-3); });
  }
  if (out.indexOf("AIza") !== -1) {
    out = out.replace(/(AIza[0-9A-Za-z_-]{30,})/g, "AIza****");
  }
  if (out.indexOf("xox") !== -1) {
    out = out.replace(/(xox[baprs]-[A-Za-z0-9-]{10,})/g, function(m) { return m.slice(0, 6) + "****" + m.slice(-3); });
  }
  if (out.indexOf("_live_") !== -1) {
    out = out.replace(/((?:sk|rk)_live_[A-Za-z0-9]{16,})/g, function(m) { return m.slice(0, 7) + "****" + m.slice(-3); });
  }
  if (out.indexOf("SG.") !== -1 || out.indexOf("ya29.") !== -1) {
    out = out.replace(/(SG\.[A-Za-z0-9_-]{20,}|ya29\.[A-Za-z0-9_-]{20,})/g, function(m) { return m.slice(0, 6) + "****" + m.slice(-3); });
  }
  if (out.indexOf("AKIA") !== -1 || out.indexOf("ASIA") !== -1) {
    out = out.replace(/(?:AKIA|ASIA)[0-9A-Z]{16}/g, "AWS_ACCESS_KEY****");
  }
  if (out.indexOf("Bearer") !== -1 || out.indexOf("bearer") !== -1) {
    out = out.replace(/(Bearer\s+)[A-Za-z0-9_\-.]{15,}/gi, "$1****");
  }
  if (out.indexOf("eyJ") !== -1) {
    out = out.replace(/(eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,})/g, function(m) { return m.slice(0, 8) + "****" + m.slice(-4); });
  }
  if (hasColon && out.indexOf("://") !== -1 && out.indexOf("@") !== -1) {
    out = out.replace(/([a-z][a-z0-9+.-]*:\/\/[^/\s:@]+:)([^@/\s]+)(@)/gi, "$1********$3");
  }
  if (hasColon || hasEq) {
    lower = lower || out.toLowerCase();
    if (lower.indexOf("pass") !== -1 || lower.indexOf("token") !== -1 || lower.indexOf("secret") !== -1 || lower.indexOf("key") !== -1 || lower.indexOf("auth") !== -1) {
      out = out.replace(/((?:"?(?:password|passwd|token|secret|api[_-]?key|auth|client[_-]?secret|access[_-]?token|refresh[_-]?token|private[_-]?key)"?)\s*[:=]\s*["']?)([^"'&,\s}]+)/gi, "$1********");
    }
  }
  if (out.indexOf(" -p ") !== -1 || out.indexOf("--") !== -1) {
    out = out.replace(/(--?(?:password|passwd|token|secret|api[_-]?key|auth)\s+)([^\s]+)/gi, "$1********");
    out = out.replace(/(-p\s+)(['"]?[^\s'"]+['"]?)/gi, "$1********");
  }
  if (hasSlash) {
    lower = lower || out.toLowerCase();
    if (lower.indexOf("users") !== -1 || lower.indexOf("/home/") !== -1) {
      out = out.replace(/([A-Z]:\\Users\\)[^\\/\s"']+/gi, "$1[USER]");
      out = out.replace(/(\/Users\/)[^/\s"']+/g, "$1[USER]");
      out = out.replace(/(\/home\/)[^/\s"']+/g, "$1[USER]");
    }
  }

  if (__cueMaskCache.size >= 2048) __cueMaskCache.clear();
  __cueMaskCache.set(str, out);
  return out;
}

var __cueRiskCache = new Map();
var __cueRiskPatterns = [
  /rmdir\s+\/s/i,
  /remove-item\s+.*-recurse/i,
  /del\s+\/[fqs]/i,
  /format\s+[a-z]:/i,
  /reg\s+delete/i,
  /clear-disk/i,
  /stop-computer/i,
  /shutdown\s+\/[sr]/i,
  /taskkill\s+\/f\s+\/im\s+(?:explorer|lsass|csrss)\.exe/i,
  /rm\s+-(?:rf|fr|r\s+-f|f\s+-r)/i,
  /\bmkfs\b/i,
  /\bdd\s+if=/i,
  /:()\s*\{\s*:\s*\|\s*:\s*&\s*\}\s*;\s*:/,
  /\bdrop\s+database\b/i
];

function __detectCommandRisk(cmd) {
  if (!cmd || typeof cmd !== "string") return null;
  var cached = __cueRiskCache.get(cmd);
  if (cached !== undefined) return cached;
  var c = cmd.toLowerCase();
  var res = null;
  if (
    c.indexOf("rm") !== -1 || c.indexOf("del") !== -1 || c.indexOf("format") !== -1 ||
    c.indexOf("disk") !== -1 || c.indexOf("shutdown") !== -1 || c.indexOf("taskkill") !== -1 ||
    c.indexOf("mkfs") !== -1 || c.indexOf("dd ") !== -1 || c.indexOf("drop ") !== -1 ||
    c.indexOf("stop-computer") !== -1 || c.indexOf(":()") !== -1
  ) {
    for (var i = 0; i < __cueRiskPatterns.length; i++) {
      if (__cueRiskPatterns[i].test(c)) {
        res = "⚠️ 破坏性指令预警";
        break;
      }
    }
  }
  if (__cueRiskCache.size >= 1024) __cueRiskCache.clear();
  __cueRiskCache.set(cmd, res);
  return res;
}

var __cueParsedEventCache = new WeakMap();
function __extractCueStepFromEvent(ev) {
  if (!ev || typeof ev !== "object") return null;
  var evType = ev.type;
  if (evType !== "toolUsed" && evType !== "cascadeJobDelivered" && evType !== "liveStatus") return null;

  var cached = __cueParsedEventCache.get(ev);
  if (cached !== undefined) return cached;

  var brief = null;
  if (evType === "toolUsed" && ev.brief) brief = ev.brief.trim();
  else if (evType === "cascadeJobDelivered" && ev.brief) brief = ev.brief.trim();
  else if (evType === "liveStatus" && (ev.text || ev.shortText) && ev.statusKind !== "hidden" && ev.statusKind !== "typing") {
    brief = (ev.shortText || ev.text).trim();
  }
  if (!brief && ev.description) brief = ev.description.trim();

  if (!brief || __isBoilerplateText(brief)) {
    __cueParsedEventCache.set(ev, null);
    return null;
  }

  var desc = ev.description ? __maskSensitive(ev.description.trim()) : "";
  var op = "";
  if (evType === "toolUsed") {
    var det = ev.detail || {};
    if (det.terminal && det.terminal.command) op = "命令: " + det.terminal.command;
    else if (det.textEditor) {
      var act = det.textEditor.action === "read" ? "读取" : det.textEditor.action === "write" ? "写入" : "编辑";
      op = act + "文件: " + (det.textEditor.path || "");
    } else if (det.search && det.search.queries && det.search.queries.length) {
      op = "搜索词: " + det.search.queries.join(" | ");
    } else if (det.searchScholar && det.searchScholar.queries && det.searchScholar.queries.length) {
      op = "学术搜索: " + det.searchScholar.queries.join(" | ");
    } else if (det.webpageExtract && det.webpageExtract.url) {
      op = "网址: " + det.webpageExtract.url;
    } else if (det.mcp) {
      op = "MCP: " + (det.mcp.server || "") + (det.mcp.argumentsPreview ? " -> " + det.mcp.argumentsPreview : "");
    } else if (det.mediaViewer && det.mediaViewer.filePath) {
      op = "查看图片: " + det.mediaViewer.filePath;
    }
    if (!op && ev.message && ev.message.param) {
      op = (ev.message.action || "参数") + ": " + ev.message.param;
    }
  } else if (evType === "cascadeJobDelivered") {
    op = ev.jobId ? "任务执行: " + ev.jobId + " (" + (ev.kind || "exec") + ")" : "";
  }

  var maskedOp = op ? __maskSensitive(op) : "";
  var risk = __detectCommandRisk(maskedOp);
  var rawStatus = ev.status || ev.state || (ev.detail && ev.detail.status);
  if (ev.error || ev.exception) rawStatus = "failed";
  else if (ev.cancelled) rawStatus = "cancelled";
  else if (!rawStatus) rawStatus = evType === "liveStatus" ? "live" : "unknown";

  var parsed = {
    eventId: ev.id || "",
    type: evType,
    tool: __maskSensitive(ev.tool || (evType === "cascadeJobDelivered" ? "cascade_exec" : (evType === "liveStatus" ? "live" : "tool"))),
    status: rawStatus,
    brief: __maskSensitive(brief),
    description: desc,
    specificOp: maskedOp,
    risk: risk,
    timestamp: Number.isFinite(ev.timestamp) ? ev.timestamp : 0
  };
  __cueParsedEventCache.set(ev, parsed);
  return parsed;
}

function __normalizeCueStatusKey(status, settled) {
  var s = typeof status === "string" ? status.toLowerCase() : "";
  if (s === "failed" || s === "error") return "failed";
  if (s === "cancelled" || s === "aborted") return "cancelled";
  if (s === "running" || s === "in_progress" || s === "streaming" || s === "start" || s === "argumentsfinished") {
    return settled ? "completed" : "running";
  }
  if (s === "pending" || s === "queued") return settled ? "cancelled" : "pending";
  if (s === "live" || s === "livestatus" || s === "info") return settled ? "completed" : "live";
  if (s === "success" || s === "completed") return "success";
  return "unknown";
}

function __renderStatusBadge(P, status, riskText, settled) {
  var s = __normalizeCueStatusKey(status, settled);
  var badge = null;
  if (s === "failed") {
    badge = (0, P.jsx)("span", { className: "px-1.5 py-0.2 rounded text-[10px] font-semibold bg-[var(--fill-danger,#ef4444)]/15 text-[var(--function-danger,#ef4444)] select-none shrink-0", children: "✕ 失败" });
  } else if (s === "running") {
    badge = (0, P.jsx)("span", { className: "px-1.5 py-0.2 rounded text-[10px] font-semibold bg-[var(--fill-warning,#f59e0b)]/15 text-[var(--function-warning,#f59e0b)] select-none shrink-0", children: "● 进行中" });
  } else if (s === "cancelled") {
    badge = (0, P.jsx)("span", { className: "px-1.5 py-0.2 rounded text-[10px] font-semibold bg-[var(--fill-quaternary)] text-[var(--text-tertiary)] select-none shrink-0", children: "⊘ 已取消" });
  } else if (s === "pending") {
    badge = (0, P.jsx)("span", { className: "px-1.5 py-0.2 rounded text-[10px] font-semibold bg-[var(--fill-warning,#f59e0b)]/10 text-[var(--function-warning,#f59e0b)] select-none shrink-0", children: "⏳ 排队中" });
  } else if (s === "live") {
    badge = (0, P.jsx)("span", { className: "px-1.5 py-0.2 rounded text-[10px] font-semibold bg-[var(--fill-accent,#3b82f6)]/15 text-[var(--function-accent,#3b82f6)] select-none shrink-0", children: "ℹ 进度" });
  } else if (s === "success" || s === "completed") {
    badge = (0, P.jsx)("span", { className: "px-1.5 py-0.2 rounded text-[10px] font-semibold bg-[var(--fill-success,#10b981)]/15 text-[var(--function-success,#10b981)] select-none shrink-0", children: "✓ 成功" });
  } else {
    badge = (0, P.jsx)("span", { className: "px-1.5 py-0.2 rounded text-[10px] font-semibold bg-[var(--fill-quaternary)] text-[var(--text-secondary)] select-none shrink-0", children: "• 已记录" });
  }
  if (riskText) {
    return (0, P.jsxs)("div", {
      className: "flex items-center gap-1 shrink-0",
      children: [
        badge,
        (0, P.jsx)("span", {
          className: "px-1.5 py-0.2 rounded text-[10px] font-semibold bg-[var(--fill-danger,#ef4444)]/20 text-[var(--function-danger,#ef4444)] border border-[var(--function-danger,#ef4444)]/30 select-none shrink-0",
          title: "提示：该命令具有破坏性，执行前需核实",
          children: riskText
        })
      ]
    });
  }
  return badge;
}

function __cleanCueLiveSteps(rawList) {
  if (!Array.isArray(rawList)) return [];
  var out = [];
  for (var i = 0; i < rawList.length; i++) {
    var st = rawList[i];
    if (!st || typeof st !== "object") continue;
    var brief = __maskSensitive(typeof st.brief === "string" ? st.brief : "");
    if (!brief || __isBoilerplateText(brief)) continue;
    out.push({
      id: typeof st.id === "string" ? st.id : ("live_c_" + i),
      type: typeof st.type === "string" ? st.type : "liveStatus",
      tool: typeof st.tool === "string" ? __maskSensitive(st.tool) : "live",
      status: typeof st.status === "string" && st.status.trim() ? st.status : "completed",
      brief: brief,
      description: __maskSensitive(typeof st.description === "string" ? st.description : ""),
      specificOp: __maskSensitive(typeof st.specificOp === "string" ? st.specificOp : ""),
      risk: __maskSensitive(typeof st.risk === "string" ? st.risk : ""),
      createdAt: Number.isFinite(st.createdAt) ? st.createdAt : 0,
      updatedAt: Number.isFinite(st.updatedAt) ? st.updatedAt : 0,
      afterAnchorId: typeof st.afterAnchorId === "string" && st.afterAnchorId ? st.afterAnchorId : null
    });
  }
  return out;
}

function __scheduleCueLiveStepPersist(sKey) {
  if (typeof window === "undefined") return;
  window.__cueLiveMap = window.__cueLiveMap || {};
  window.__cueLiveTimers = window.__cueLiveTimers || {};
  if (window.__cueLiveTimers[sKey]) clearTimeout(window.__cueLiveTimers[sKey]);
  window.__cueLiveTimers[sKey] = setTimeout(function() {
    delete window.__cueLiveTimers[sKey];
    try {
      var list = window.__cueLiveMap[sKey] || [];
      localStorage.setItem(sKey, JSON.stringify(list));
      // Prune old cue_live_ keys if localStorage grows large (> 80 turns)
      var liveKeys = [];
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf("cue_live_") === 0 && k !== sKey) liveKeys.push(k);
      }
      if (liveKeys.length > 80) {
        for (var j = 0; j < liveKeys.length - 80; j++) localStorage.removeItem(liveKeys[j]);
      }
    } catch (e) {}
  }, 350);
}

function __loadTurnLiveSteps(sKey) {
  if (typeof window === "undefined") return [];
  window.__cueLiveMap = window.__cueLiveMap || {};
  window.__cueLiveVersions = window.__cueLiveVersions || {};
  if (Object.prototype.hasOwnProperty.call(window.__cueLiveMap, sKey)) {
    return window.__cueLiveMap[sKey];
  }
  var parsed = [];
  try {
    var raw = localStorage.getItem(sKey);
    if (raw) {
      var arr = JSON.parse(raw);
      parsed = __cleanCueLiveSteps(arr);
      if (Array.isArray(arr) && parsed.length !== arr.length) __scheduleCueLiveStepPersist(sKey);
    }
  } catch (e) {
    parsed = [];
  }
  window.__cueLiveMap[sKey] = parsed;
  window.__cueLiveVersions[sKey] = (window.__cueLiveVersions[sKey] || 0) + 1;
  return parsed;
}

function __getCueLiveVersion(sKey) {
  if (typeof window === "undefined") return 0;
  window.__cueLiveVersions = window.__cueLiveVersions || {};
  return window.__cueLiveVersions[sKey] || 0;
}

function __recordTurnLiveStep(sKey, text, eventId, afterAnchorId) {
  if (typeof window === "undefined" || !text || typeof text !== "string") return false;
  var brief = __maskSensitive(text.trim());
  if (!brief || __isBoilerplateText(brief)) return false;

  var prevList = __loadTurnLiveSteps(sKey);
  var last = prevList.length > 0 ? prevList[prevList.length - 1] : null;
  if (last && last.brief === brief && last.status === "live") return false;
  if (prevList.some(function(x) { return x.brief === brief && (eventId ? x.id === eventId : true); })) return false;

  var now = Date.now();
  var nextList = [];
  var startIdx = prevList.length >= 50 ? prevList.length - 49 : 0;
  for (var i = startIdx; i < prevList.length; i++) {
    var item = prevList[i];
    nextList.push(item.status === "live" ? Object.assign({}, item, { status: "completed" }) : item);
  }
  var id = eventId || ("live_" + now + "_" + Math.random().toString(36).slice(2, 6));
  nextList.push({
    id: id,
    type: "liveStatus",
    tool: "live",
    status: "live",
    brief: brief,
    description: "",
    specificOp: "",
    risk: null,
    afterAnchorId: afterAnchorId || null,
    createdAt: now,
    updatedAt: now
  });

  window.__cueLiveMap[sKey] = nextList;
  window.__cueLiveVersions = window.__cueLiveVersions || {};
  window.__cueLiveVersions[sKey] = (window.__cueLiveVersions[sKey] || 0) + 1;
  __scheduleCueLiveStepPersist(sKey);
  return true;
}

function __escapeMarkdown(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\r\n?/g, "\n")
    .replace(/\\/g, "\\\\")
    .replace(/\x60/g, "\\\x60")
    .replace(/([*_{}#+\-.!|])/g, "\\$1")
    .replace(/\[/g, "\\[")
    .replace(/\]/g, "\\]")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)")
    .replace(/\n/g, "<br>");
}

function __exportTurnStepsAsMarkdown(title, steps) {
  try {
    var md = "# Cue Agent 执行步骤审计记录\n\n";
    md += "- **生成时间**: " + new Date().toLocaleString() + "\n";
    md += "- **审计轮次**: " + __escapeMarkdown(__maskSensitive(title)) + "\n";
    md += "- **总步骤数**: " + (steps ? steps.length : 0) + " 步\n";
    md += "- **脱敏状态**: 已执行敏感凭据过滤与遮蔽\n\n---\n\n";
    if (steps && steps.length) {
      for (var idx = 0; idx < steps.length; idx++) {
        var st = steps[idx];
        var status = typeof st.status === "string" ? st.status.toLowerCase() : "";
        var badge = (status === "failed" || status === "error") ? "[失败]"
          : (status === "running" || status === "in_progress" || status === "streaming" || status === "start") ? "[进行中]"
          : (status === "cancelled" || status === "aborted") ? "[已取消]"
          : (status === "live" || status === "livestatus" || status === "info") ? "[进度]"
          : (status === "pending" || status === "queued") ? "[排队]"
          : (status === "success" || status === "completed") ? "[成功]" : "[已记录]";
        var risk = st.risk ? " [" + __escapeMarkdown(__maskSensitive(st.risk)) + "]" : "";
        var cleanBrief = __escapeMarkdown(__maskSensitive(st.brief || "未命名步骤"));
        md += "### " + (idx + 1) + ". " + badge + risk + " " + cleanBrief + "\n\n";
        if (st.tool) md += "- **工具类型**: " + __escapeMarkdown(__maskSensitive(st.tool)) + "\n";
        if (st.description && st.description !== st.brief) md += "- **操作描述**: " + __escapeMarkdown(__maskSensitive(st.description)) + "\n";
        if (st.specificOp) {
          var op = __maskSensitive(st.specificOp);
          var fence = String.fromCharCode(96).repeat(3);
          var runs = op.match(new RegExp(String.fromCharCode(96) + "+", "g")) || [];
          for (var r = 0; r < runs.length; r++) {
            if (runs[r].length >= fence.length) fence = String.fromCharCode(96).repeat(runs[r].length + 1);
          }
          md += "\n" + fence + "text\n" + op + "\n" + fence + "\n\n";
        }
        md += "\n";
      }
    }
    var blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "cue_audit_" + Date.now() + ".md";
    document.body.appendChild(a);
    a.click();
    setTimeout(function() {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 500);
  } catch (e) {
    console.error("Export audit log failed:", e);
  }
}

/* Tail-checkpoint Incremental Event Indexer (with Anchor Boundary Support) */
var __cueEmptyEventList = [];
var __cueMissingBeforeMessage = { messageIndex: -1, userIndex: -1, userEvent: null, userMsgId: null, prevAnchorIndex: -1, prevAnchorId: null, prevAnchorTimestamp: -Infinity, isFirstReplyInTurn: false, events: __cueEmptyEventList };
var __cueMissingUserMessage = { userIndex: -1, endIndex: -1, hasRenderableReply: false, isCascadeTurn: false, isSettled: false, lastReplyIndex: -1, lastReplyId: null, lastReplyTs: -Infinity, hasTrailingSteps: false, events: __cueEmptyEventList };
var __cueIncrementalEventSnapshots = new WeakMap();
var __cueLatestIncrementalEventSnapshot = null;
var __cueTailCheckpoint = null;
var __cueEventSelectionCache = new Map();
var __cueSelectionSnapshotMetadata = new WeakMap();

function __isCueRenderableAssistantEvent(ev) {
  if (!ev || ev.type !== "chat" || ev.sender !== "assistant" || ev.userCanceled || ev.noRender) return false;
  if (ev.form || (ev.content && ev.content.trim()) || ev.thought || ev.linkActionCard) return true;
  if (Array.isArray(ev.options) && ev.options.some(function(o) { return typeof o === "string" && o.trim(); })) return true;
  if (Array.isArray(ev.contents) && ev.contents.length > 0) return true;
  if (Array.isArray(ev.referencedEvents) && ev.referencedEvents.length > 0) return true;
  if (Array.isArray(ev.attachments) && ev.attachments.some(function(a) { return a && a.type !== "addon_resource"; })) return true;
  return false;
}

function __isCueStepEventFast(ev) {
  if (!ev) return false;
  var t = ev.type;
  return t === "toolUsed" || t === "cascadeJobDelivered" || (t === "liveStatus" && ev.statusKind !== "hidden" && ev.statusKind !== "typing");
}

function __cueCaptureCheckpoint(shared, eventsLen, latestUserIndex, latestUserEvent) {
  var cpLen = Math.max(0, eventsLen - 8);
  var cpMap = new Map();
  shared.indexById.forEach(function(idx, id) {
    if (idx < cpLen) cpMap.set(id, idx);
  });
  var cpLastUser = shared.lastUserAt.slice(0, cpLen);
  var cpLastAnchor = shared.lastAnchorAt.slice(0, cpLen);
  var cpUserIndexes = [];
  for (var i = 0; i < shared.userIndexes.length; i++) {
    if (shared.userIndexes[i] < cpLen) cpUserIndexes.push(shared.userIndexes[i]);
    else break;
  }
  var cpLatestUserIndex = cpUserIndexes.length ? cpUserIndexes[cpUserIndexes.length - 1] : -1;
  var cpLatestUserEvent = cpLatestUserIndex >= 0 ? shared.events[cpLatestUserIndex] : null;
  __cueTailCheckpoint = {
    length: cpLen,
    eventsRef: shared.events.slice(0, cpLen),
    indexById: cpMap,
    lastUserAt: cpLastUser,
    lastAnchorAt: cpLastAnchor,
    userIndexes: cpUserIndexes,
    latestUserIndex: cpLatestUserIndex,
    latestUserEvent: cpLatestUserEvent
  };
}

function __cueScanRangeIntoShared(allEvts, startIdx, shared, latestUserIndex, latestUserEvent) {
  var lastAnchorIndex = startIdx > 0 ? shared.lastAnchorAt[startIdx - 1] : -1;
  for (var index = startIdx; index < allEvts.length; index++) {
    var event = allEvts[index];
    if (event && event.id != null && !shared.indexById.has(event.id)) shared.indexById.set(event.id, index);
    if (event && event.type === "chat" && event.sender === "user" && !event.noRender) {
      latestUserIndex = index;
      latestUserEvent = event;
      lastAnchorIndex = index;
      shared.userIndexes.push(index);
    } else if (__isCueRenderableAssistantEvent(event)) {
      lastAnchorIndex = index;
    }
    shared.lastUserAt.push(latestUserIndex);
    shared.lastAnchorAt.push(lastAnchorIndex);
  }
  shared.events = allEvts;
  return { latestUserIndex: latestUserIndex, latestUserEvent: latestUserEvent };
}

function __cueCreateFullEventSnapshot(allEvts) {
  var shared = {
    events: allEvts,
    indexById: new Map(),
    lastUserAt: [],
    lastAnchorAt: [],
    userIndexes: []
  };
  var tail = __cueScanRangeIntoShared(allEvts, 0, shared, -1, null);
  __cueCaptureCheckpoint(shared, allEvts.length, tail.latestUserIndex, tail.latestUserEvent);
  return {
    events: allEvts,
    length: allEvts.length,
    shared: shared,
    latestUserIndex: tail.latestUserIndex,
    latestUserEvent: tail.latestUserEvent
  };
}

function __getCueEventIndex(allEvts) {
  if (!Array.isArray(allEvts)) return null;
  var sameArray = __cueIncrementalEventSnapshots.get(allEvts);
  if (sameArray) return sameArray;

  var previous = __cueLatestIncrementalEventSnapshot;
  if (previous) {
    var minLen = Math.min(previous.length, allEvts.length);
    var mismatch = 0;
    while (mismatch < minLen && allEvts[mismatch] === previous.events[mismatch]) mismatch++;

    // Pure append or identical contents
    if (mismatch === previous.length) {
      var resSame = __cueScanRangeIntoShared(allEvts, previous.length, previous.shared, previous.latestUserIndex, previous.latestUserEvent);
      var snapAppend = {
        events: allEvts,
        length: allEvts.length,
        shared: previous.shared,
        latestUserIndex: resSame.latestUserIndex,
        latestUserEvent: resSame.latestUserEvent
      };
      if (!__cueTailCheckpoint || allEvts.length - __cueTailCheckpoint.length >= 32) {
        __cueCaptureCheckpoint(previous.shared, allEvts.length, resSame.latestUserIndex, resSame.latestUserEvent);
      }
      __cueIncrementalEventSnapshots.set(allEvts, snapAppend);
      __cueLatestIncrementalEventSnapshot = snapAppend;
      return snapAppend;
    }

    // Tail in-place edit (streaming reply tokens or updating last tool status): restore from checkpoint cleanly in O(tail)!
    var cp = __cueTailCheckpoint;
    if (cp && mismatch >= cp.length && allEvts.length >= cp.length) {
      var cpOk = true;
      for (var k = 0; k < cp.length; k++) {
        if (allEvts[k] !== cp.eventsRef[k]) { cpOk = false; break; }
      }
      if (cpOk) {
        var clonedShared = {
          events: allEvts,
          indexById: new Map(cp.indexById),
          lastUserAt: cp.lastUserAt.slice(),
          lastAnchorAt: cp.lastAnchorAt.slice(),
          userIndexes: cp.userIndexes.slice()
        };
        var tailRes = __cueScanRangeIntoShared(allEvts, cp.length, clonedShared, cp.latestUserIndex, cp.latestUserEvent);
        var snapTail = {
          events: allEvts,
          length: allEvts.length,
          shared: clonedShared,
          latestUserIndex: tailRes.latestUserIndex,
          latestUserEvent: tailRes.latestUserEvent
        };
        if (allEvts.length - cp.length >= 32) {
          __cueCaptureCheckpoint(clonedShared, allEvts.length, tailRes.latestUserIndex, tailRes.latestUserEvent);
        }
        __cueIncrementalEventSnapshots.set(allEvts, snapTail);
        __cueLatestIncrementalEventSnapshot = snapTail;
        return snapTail;
      }
    }
  }

  var snapshot = __cueCreateFullEventSnapshot(allEvts);
  __cueIncrementalEventSnapshots.set(allEvts, snapshot);
  __cueLatestIncrementalEventSnapshot = snapshot;
  return snapshot;
}

function __cueFindNextUserIndex(snapshot, userIndex) {
  var indexes = snapshot.shared.userIndexes;
  var low = 0;
  var high = indexes.length;
  while (low < high) {
    var middle = (low + high) >>> 1;
    if (indexes[middle] <= userIndex) low = middle + 1;
    else high = middle;
  }
  var next = low < indexes.length ? indexes[low] : snapshot.length;
  return next < snapshot.length ? next : snapshot.length;
}

function __memoizeCueEventSelection(key, allEvts, startIndex, endIndex, metadata, snapshot) {
  var start = Math.max(0, Math.min(allEvts.length, startIndex));
  var end = Math.max(start, Math.min(allEvts.length, endIndex));
  var length = end - start;
  var cached = __cueEventSelectionCache.get(key);
  var cachedMetadata = cached && __cueSelectionSnapshotMetadata.get(cached);
  var unchanged = !!cached && !!cachedMetadata && cached.events.length === length &&
    cachedMetadata.start === start && cachedMetadata.end === end;

  if (unchanged) {
    var keys = Object.keys(metadata);
    for (var fi = 0; fi < keys.length; fi++) {
      var field = keys[fi];
      if (cached[field] !== metadata[field]) { unchanged = false; break; }
    }
  }
  if (unchanged && cachedMetadata.shared === snapshot?.shared && end <= cachedMetadata.sourceLength) {
    return cached;
  }
  if (unchanged) {
    for (var offset = 0; offset < length; offset++) {
      if (cached.events[offset] !== allEvts[start + offset]) { unchanged = false; break; }
    }
  }
  if (unchanged) {
    return cached;
  }
  var selection = Object.assign({}, metadata, {
    events: length ? allEvts.slice(start, end) : __cueEmptyEventList
  });
  __cueSelectionSnapshotMetadata.set(selection, {
    start: start,
    end: end,
    shared: snapshot ? snapshot.shared : null,
    sourceLength: snapshot ? snapshot.length : allEvts.length
  });
  __cueEventSelectionCache.set(key, selection);
  if (__cueEventSelectionCache.size > 4096) {
    var oldestKey = __cueEventSelectionCache.keys().next().value;
    __cueEventSelectionCache.delete(oldestKey);
  }
  return selection;
}

function __getCueLatestTurn(allEvts) {
  var snapshot = __getCueEventIndex(allEvts);
  if (!snapshot) return { userIndex: -1, userEvent: null, latestAnchorIndex: -1, latestAnchorId: null, events: Array.isArray(allEvts) ? allEvts : __cueEmptyEventList };
  var userIndex = snapshot.latestUserIndex;
  var userEvent = snapshot.latestUserEvent;
  var latestAnchorIndex = allEvts.length > 0 ? snapshot.shared.lastAnchorAt[allEvts.length - 1] : -1;
  var latestAnchorEv = latestAnchorIndex >= 0 ? allEvts[latestAnchorIndex] : null;
  var latestAnchorId = latestAnchorEv && latestAnchorEv.id != null ? String(latestAnchorEv.id) : null;
  var key = "latest:" + String(userEvent && userEvent.id != null ? userEvent.id : userIndex) + ":" + String(latestAnchorId || latestAnchorIndex);
  return __memoizeCueEventSelection(
    key,
    allEvts,
    userIndex >= 0 ? userIndex + 1 : 0,
    allEvts.length,
    {
      userIndex: userIndex,
      userEvent: userEvent,
      latestAnchorIndex: latestAnchorIndex,
      latestAnchorId: latestAnchorId
    },
    snapshot
  );
}

function __getCueDeltaEventsBeforeMessage(allEvts, eventId) {
  var snapshot = __getCueEventIndex(allEvts);
  if (!snapshot || eventId == null || !snapshot.shared.indexById.has(eventId)) return __cueMissingBeforeMessage;
  var messageIndex = snapshot.shared.indexById.get(eventId);
  if (messageIndex >= snapshot.length) return __cueMissingBeforeMessage;
  var userIndex = snapshot.shared.lastUserAt[messageIndex];
  var userEvent = userIndex >= 0 ? allEvts[userIndex] : null;
  var prevAnchorIndex = messageIndex > 0 ? snapshot.shared.lastAnchorAt[messageIndex - 1] : -1;
  var startIndex = Math.max(userIndex + 1, prevAnchorIndex + 1);
  var prevAnchorEv = prevAnchorIndex >= 0 ? allEvts[prevAnchorIndex] : null;
  var prevAnchorTimestamp = prevAnchorEv && Number.isFinite(prevAnchorEv.timestamp) ? prevAnchorEv.timestamp : -Infinity;
  var prevAnchorId = prevAnchorEv && prevAnchorEv.id != null ? String(prevAnchorEv.id) : null;
  var userMsgId = userEvent && userEvent.id != null ? String(userEvent.id) : null;
  var isFirstReplyInTurn = prevAnchorIndex <= userIndex;
  return __memoizeCueEventSelection(
    "delta:" + String(eventId),
    allEvts,
    startIndex,
    messageIndex,
    {
      messageIndex: messageIndex,
      userIndex: userIndex,
      userEvent: userEvent,
      userMsgId: userMsgId,
      prevAnchorIndex: prevAnchorIndex,
      prevAnchorId: prevAnchorId,
      prevAnchorTimestamp: prevAnchorTimestamp,
      isFirstReplyInTurn: isFirstReplyInTurn
    },
    snapshot
  );
}

function __getCueEventsBeforeMessage(allEvts, eventId) {
  return __getCueDeltaEventsBeforeMessage(allEvts, eventId);
}

function __getCueEventsForUserMessage(allEvts, userMessageId) {
  var snapshot = __getCueEventIndex(allEvts);
  if (!snapshot || userMessageId == null || !snapshot.shared.indexById.has(userMessageId)) return __cueMissingUserMessage;
  var userIndex = snapshot.shared.indexById.get(userMessageId);
  if (userIndex >= snapshot.length) return __cueMissingUserMessage;
  var endIndex = __cueFindNextUserIndex(snapshot, userIndex);
  return __memoizeCueEventSelection("user:" + String(userMessageId), allEvts, userIndex + 1, endIndex, { userIndex: userIndex }, snapshot);
}

function __getCueTrailingTurnInfo(allEvts, userMessageId) {
  var snapshot = __getCueEventIndex(allEvts);
  if (!snapshot || userMessageId == null || !snapshot.shared.indexById.has(userMessageId)) return __cueMissingUserMessage;
  var userIndex = snapshot.shared.indexById.get(userMessageId);
  if (userIndex >= snapshot.length) return __cueMissingUserMessage;
  var endIndex = __cueFindNextUserIndex(snapshot, userIndex);
  var userEvt = allEvts[userIndex];
  var isCascadeTurn = !!(userEvt && userEvt.taskMode === "cascade");
  var lastReplyIndex = -1;
  var hasRenderableReply = false;
  for (var i = endIndex - 1; i > userIndex; i--) {
    var ev = allEvts[i];
    if (!ev) continue;
    if (!hasRenderableReply && __isCueRenderableAssistantEvent(ev)) {
      hasRenderableReply = true;
      lastReplyIndex = i;
    }
    if (!isCascadeTurn && ev.type === "chat" && ev.taskMode === "cascade") {
      isCascadeTurn = true;
    }
  }
  var sliceStart = hasRenderableReply ? lastReplyIndex + 1 : userIndex + 1;
  var lastReplyEv = lastReplyIndex >= 0 ? allEvts[lastReplyIndex] : null;
  var lastReplyId = lastReplyEv && lastReplyEv.id != null ? String(lastReplyEv.id) : null;
  var lastReplyTs = lastReplyEv && Number.isFinite(lastReplyEv.timestamp) ? lastReplyEv.timestamp : -Infinity;
  var hasTrailingSteps = false;
  for (var j = sliceStart; j < endIndex; j++) {
    if (__isCueStepEventFast(allEvts[j])) {
      hasTrailingSteps = true;
      break;
    }
  }
  return __memoizeCueEventSelection(
    "trail:" + String(userMessageId),
    allEvts,
    sliceStart,
    endIndex,
    {
      userIndex: userIndex,
      endIndex: endIndex,
      hasRenderableReply: hasRenderableReply,
      isCascadeTurn: isCascadeTurn,
      isSettled: !!(hasRenderableReply || endIndex < snapshot.length),
      lastReplyIndex: lastReplyIndex,
      lastReplyId: lastReplyId,
      lastReplyTs: lastReplyTs,
      hasTrailingSteps: hasTrailingSteps
    },
    snapshot
  );
}

function __buildCueStepsFromEvents(evts, liveSteps, opts) {
  var settled = !!(opts && opts.settled);
  var filterTsMin = opts && opts.minTs !== undefined ? opts.minTs : -Infinity;
  var filterTsMax = opts && opts.maxTs !== undefined ? opts.maxTs : Infinity;
  var includeUnscopedLive = opts && opts.includeUnscopedLive !== undefined ? opts.includeUnscopedLive : true;
  var hasMatchAnchor = !!(opts && Object.prototype.hasOwnProperty.call(opts, "matchAnchorId"));
  var matchAnchorId = hasMatchAnchor ? opts.matchAnchorId : undefined;

  var res = [];
  var seenIds = new Set();
  if (evts && evts.length) {
    for (var i = 0; i < evts.length; i++) {
      var ev = evts[i];
      var parsed = __extractCueStepFromEvent(ev);
      if (!parsed) continue;
      var evKey = parsed.eventId || (parsed.type + "_" + i);
      if (seenIds.has(evKey)) continue;
      seenIds.add(evKey);
      if (settled && (parsed.status === "live" || parsed.status === "running" || parsed.status === "streaming" || parsed.status === "start" || parsed.status === "argumentsFinished" || parsed.status === "in_progress")) {
        res.push(Object.assign({}, parsed, { id: evKey, status: "completed" }));
      } else {
        res.push(Object.assign({}, parsed, { id: evKey }));
      }
    }
  }

  if (liveSteps && liveSteps.length) {
    var seenLiveBriefs = new Set();
    for (var r = 0; r < res.length; r++) seenLiveBriefs.add(res[r].brief);
    for (var j = 0; j < liveSteps.length; j++) {
      var ls = liveSteps[j];
      if (!ls || !ls.brief || __isBoilerplateText(ls.brief)) continue;
      var ts = Number.isFinite(ls.createdAt) ? ls.createdAt : 0;
      if (hasMatchAnchor) {
        var lsAnchor = ls.afterAnchorId != null ? String(ls.afterAnchorId) : null;
        if (lsAnchor !== null) {
          if (lsAnchor !== matchAnchorId) continue;
        } else {
          if (!includeUnscopedLive) continue;
          if (ts > 0 && (ts < filterTsMin || ts > filterTsMax)) continue;
        }
      } else {
        if (ts > 0) {
          if (ts < filterTsMin || ts > filterTsMax) continue;
        } else if (!includeUnscopedLive) {
          continue;
        }
      }
      var liveKey = ls.id || ("live_" + ts + "_" + j);
      if (seenIds.has(liveKey) || seenLiveBriefs.has(ls.brief)) continue;
      seenIds.add(liveKey);
      seenLiveBriefs.add(ls.brief);
      res.push(settled && ls.status === "live" ? Object.assign({}, ls, { status: "completed" }) : ls);
    }
  }
  return res;
}

function __computeCueStepStats(steps) {
  var ok = 0, fail = 0, running = 0, risk = 0;
  for (var i = 0; i < steps.length; i++) {
    var st = steps[i];
    if (st.risk) risk++;
    var k = __normalizeCueStatusKey(st.status, false);
    if (k === "failed") fail++;
    else if (k === "running" || k === "live" || k === "pending") running++;
    else ok++;
  }
  return { total: steps.length, ok: ok, fail: fail, running: running, risk: risk };
}

/* Reusable Memoized UI Subcomponents (Modeled on Manus compact single-line + windowed drawer) */
var __CueStepRow = eO.memo(function CueStepRow(props) {
  var st = props.step;
  var idx = props.index;
  var settled = props.settled;
  var hasDetail = !!(st.specificOp || (st.description && st.description !== st.brief));
  var normStatus = __normalizeCueStatusKey(st.status, settled);
  var defaultOpen = !!(normStatus === "failed" || st.risk);
  var _open = (0, eO.useState)(defaultOpen);
  var detailOpen = _open[0];
  var setDetailOpen = _open[1];
  var _copied = (0, eO.useState)(false);
  var copied = _copied[0];
  var setCopied = _copied[1];

  var handleRowClick = function() {
    if (hasDetail) setDetailOpen(!detailOpen);
  };
  var handleCopy = function(ev) {
    ev.stopPropagation();
    if (navigator && navigator.clipboard && st.specificOp) {
      navigator.clipboard.writeText(st.specificOp);
      setCopied(true);
      setTimeout(function() { setCopied(false); }, 1200);
    }
  };

  return (0, P.jsxs)("div", {
    style: { contain: "layout style" },
    className: (0, G.cn)(
      "flex flex-col rounded-lg border border-[var(--border-subtle)] bg-[var(--background-menu-white)]/70 px-2.5 py-1.5 text-[12px] leading-[18px]",
      hasDetail && "cursor-pointer hover:bg-[var(--fill-quaternary)]/35",
      !settled && normStatus === "running" && "border-[var(--function-brand)]/40"
    ),
    onClick: handleRowClick,
    children: [
      (0, P.jsxs)("div", {
        className: "flex items-center gap-1.5 min-w-0",
        children: [
          (0, P.jsx)("span", { className: "shrink-0 font-mono text-[11px] text-[var(--text-tertiary)] select-none tabular-nums", children: (idx + 1) + "." }),
          __renderStatusBadge(P, st.status, st.risk, settled),
          st.tool && (0, P.jsx)("span", { className: "px-1.5 py-0.2 rounded text-[10px] font-mono bg-[var(--fill-quaternary)] text-[var(--text-secondary)] select-none shrink-0 max-w-[110px] truncate", children: st.tool }),
          (0, P.jsx)("span", { className: "font-medium text-[12.5px] text-[var(--text-primary)] truncate flex-1 min-w-0 select-text", title: st.brief, children: st.brief }),
          hasDetail && (0, P.jsx)("span", { className: "shrink-0 text-[10px] text-[var(--text-tertiary)] select-none ms-1", children: detailOpen ? "▲" : "▼" })
        ]
      }),
      detailOpen && hasDetail && (0, P.jsxs)("div", {
        className: "mt-1.5 pt-1.5 border-t border-[var(--border-subtle)]/50 flex flex-col gap-1",
        onClick: function(ev) { ev.stopPropagation(); },
        children: [
          st.description && st.description !== st.brief && (0, P.jsxs)("div", {
            className: "text-[11px] text-[var(--text-secondary)] select-text flex items-start gap-1",
            children: [
              (0, P.jsx)("span", { className: "text-[var(--text-tertiary)] shrink-0 font-medium select-none", children: "描述:" }),
              (0, P.jsx)("span", { className: "break-all", children: st.description })
            ]
          }),
          st.specificOp && (0, P.jsxs)("div", {
            className: "relative group/op",
            children: [
              (0, P.jsx)("code", {
                className: "block p-1.5 pr-12 rounded-md bg-[var(--fill-quaternary)]/70 text-[var(--text-primary)] text-[11px] font-mono whitespace-pre-wrap break-all select-text border border-[var(--border-subtle)]",
                children: st.specificOp
              }),
              (0, P.jsx)("button", {
                type: "button",
                className: "absolute top-1 right-1 px-1.5 py-0.5 rounded text-[10px] bg-[var(--background-menu-white)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer select-none",
                onClick: handleCopy,
                children: copied ? "✓ 已复制" : "复制"
              })
            ]
          })
        ]
      })
    ]
  });
});

var __CueStepWindowedList = eO.memo(function CueStepWindowedList(props) {
  var steps = props.steps;
  var settled = props.settled;
  var _limit = (0, eO.useState)(40);
  var visibleLimit = _limit[0];
  var setVisibleLimit = _limit[1];

  var total = steps.length;
  var startOffset = Math.max(0, total - visibleLimit);
  var visibleSlice = startOffset > 0 ? steps.slice(startOffset) : steps;

  return (0, P.jsxs)("div", {
    style: { scrollbarWidth: "thin", contain: "layout style" },
    className: "max-h-[300px] overflow-y-auto flex flex-col gap-1.5 pr-1 mt-1.5 select-text",
    children: [
      startOffset > 0 && (0, P.jsxs)("div", {
        className: "flex items-center justify-between gap-2 px-2 py-1 rounded-lg bg-[var(--fill-quaternary)]/60 text-[11px] text-[var(--text-secondary)] select-none shrink-0",
        children: [
          (0, P.jsx)("span", { children: "前面还有 " + startOffset + " 条较早步骤（当前展示最近 " + visibleSlice.length + " 条）" }),
          (0, P.jsxs)("div", {
            className: "flex items-center gap-1.5",
            children: [
              (0, P.jsx)("button", {
                type: "button",
                className: "px-1.5 py-0.5 rounded bg-[var(--background-menu-white)] border border-[var(--border-subtle)] hover:bg-[var(--fill-tertiary)] cursor-pointer",
                onClick: function() { setVisibleLimit(visibleLimit + 60); },
                children: "+60 条"
              }),
              (0, P.jsx)("button", {
                type: "button",
                className: "px-1.5 py-0.5 rounded bg-[var(--background-menu-white)] border border-[var(--border-subtle)] hover:bg-[var(--fill-tertiary)] cursor-pointer",
                onClick: function() { setVisibleLimit(total + 1000); },
                children: "显示全部"
              })
            ]
          })
        ]
      }),
      visibleSlice.map(function(st, i) {
        var realIdx = startOffset + i;
        return (0, P.jsx)(__CueStepRow, {
          step: st,
          index: realIdx,
          settled: settled
        }, st.id || ("row_" + realIdx));
      })
    ]
  });
});

var __CueCollapsibleStepDrawer = eO.memo(function CueCollapsibleStepDrawer(props) {
  var title = props.title;
  var steps = props.steps;
  var settled = props.settled;
  var exportTitle = props.exportTitle;
  var onExportFull = props.onExportFull;
  var defaultExpanded = !!props.defaultExpanded;
  var className = props.className || "";

  var _exp = (0, eO.useState)(defaultExpanded);
  var expanded = _exp[0];
  var setExpanded = _exp[1];

  var stats = (0, eO.useMemo)(function() { return __computeCueStepStats(steps); }, [steps]);
  if (!steps || !steps.length) return null;

  return (0, P.jsxs)("div", {
    style: { contain: "layout style" },
    className: (0, G.cn)("flex flex-col p-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--background-menu-white)]/85 select-text", className),
    children: [
      (0, P.jsxs)("div", {
        className: (0, G.cn)("flex items-center justify-between gap-2 select-none", expanded && "pb-1.5 border-b border-[var(--border-subtle)]/50"),
        children: [
          (0, P.jsxs)("button", {
            type: "button",
            className: "flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)] cursor-pointer bg-transparent border-0 p-0 min-w-0 flex-1 text-left",
            onClick: function() { setExpanded(!expanded); },
            children: [
              (0, P.jsx)("span", { className: "shrink-0", children: "🛠️" }),
              (0, P.jsx)("span", { className: "font-semibold truncate", children: title }),
              (0, P.jsx)("span", { className: "px-1.5 py-0.2 rounded bg-[var(--fill-quaternary)] text-[var(--text-secondary)] font-mono text-[11px] shrink-0", children: stats.total + " 步" }),
              stats.fail > 0 && (0, P.jsx)("span", { className: "px-1.5 py-0.2 rounded bg-[var(--fill-danger,#ef4444)]/15 text-[var(--function-danger,#ef4444)] font-mono text-[10px] shrink-0", children: "✕ " + stats.fail }),
              stats.risk > 0 && (0, P.jsx)("span", { className: "px-1.5 py-0.2 rounded bg-[var(--fill-danger,#ef4444)]/20 text-[var(--function-danger,#ef4444)] font-mono text-[10px] shrink-0", children: "⚠️ " + stats.risk }),
              (0, P.jsx)("span", { className: "text-[11px] text-[var(--text-tertiary)] shrink-0 ml-1", children: expanded ? "收起 ▲" : "展开 ▼" })
            ]
          }),
          (0, P.jsxs)("div", {
            className: "flex items-center gap-1 shrink-0",
            children: [
              (0, P.jsx)("button", {
                type: "button",
                className: "px-2 py-0.5 rounded text-[11px] font-medium bg-[var(--fill-quaternary)] hover:bg-[var(--fill-tertiary)] text-[var(--text-secondary)] transition-colors select-none cursor-pointer",
                onClick: function(ev) {
                  ev.stopPropagation();
                  __exportTurnStepsAsMarkdown(exportTitle || "Turn", steps);
                },
                title: "导出当前记录 (Markdown)",
                children: "📥 导出"
              }),
              onExportFull && (0, P.jsx)("button", {
                type: "button",
                className: "px-2 py-0.5 rounded text-[11px] font-medium bg-[var(--fill-quaternary)] hover:bg-[var(--fill-tertiary)] text-[var(--text-secondary)] transition-colors select-none cursor-pointer",
                onClick: function(ev) {
                  ev.stopPropagation();
                  onExportFull();
                },
                title: "导出所属整轮的全部执行记录",
                children: "📥 整轮"
              })
            ]
          })
        ]
      }),
      expanded && (0, P.jsx)(__CueStepWindowedList, { steps: steps, settled: settled })
    ]
  });
});

function __exportFullTurnByUserMsgId(sessionId, allEvts, userMsgId, fallbackEvts, title) {
  var sKey = __getTurnKey(sessionId, userMsgId);
  var liveSteps = __loadTurnLiveSteps(sKey);
  var range = userMsgId ? __getCueEventsForUserMessage(allEvts, userMsgId) : null;
  var evts = range && range.userIndex >= 0 ? range.events : (fallbackEvts || __cueEmptyEventList);
  var fullSteps = __buildCueStepsFromEvents(evts, liveSteps, { settled: true });
  __exportTurnStepsAsMarkdown(title || ("Turn_" + (userMsgId || "full")), fullSteps);
}
