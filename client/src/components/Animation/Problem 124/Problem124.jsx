import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import "./Problem124.css";

export default function Problem124({ stepData }) {
  const {
    activeNodeId = null, // e.g. "node-20"
    leftGain = null,
    rightGain = null,
    localPathSum = null,
    returnedGain = null,
    maxSum = "-INF",
    winningPathNodes = [], // e.g. ["node-15", "node-20", "node-7"]
    winningPathEdges = [], // e.g. [["node-20", "node-15"], ["node-20", "node-7"]]
    state = {},
    output
  } = stepData || {};

  useEffect(() => {
    const applyTheme = () => {
      const raw = localStorage.getItem("aafps_theme");
      const theme = raw ? raw.replace(/^"|"$/g, "").trim().toLowerCase() : "dark";
      const isLight = theme === "light" || theme === "day";
      const nextTheme = isLight ? "light" : "dark";

      if (document.documentElement.getAttribute("data-theme") !== nextTheme) {
        document.documentElement.setAttribute("data-theme", nextTheme);
      }
      document.documentElement.classList.toggle("light", isLight);
    };

    applyTheme();

    const handleStorage = (e) => {
      if (!e.key || e.key === "aafps_theme") {
        applyTheme();
      }
    };

    window.addEventListener("storage", handleStorage);
    const intervalId = setInterval(applyTheme, 500);

    return () => {
      window.removeEventListener("storage", handleStorage);
      clearInterval(intervalId);
    };
  }, []);

  // Cartesian coordinates for a balanced 3-level binary tree: viewBox="0 0 400 240"
  const treeNodes = [
    { id: "node-root", val: -10, cx: 200, cy: 45, label: "root (-10)" },
    { id: "node-9", val: 9, cx: 100, cy: 125, label: "left (9)" },
    { id: "node-20", val: 20, cx: 300, cy: 125, label: "right (20)" },
    { id: "node-15", val: 15, cx: 240, cy: 200, label: "leaf (15)" },
    { id: "node-7", val: 7, cx: 360, cy: 200, label: "leaf (7)" }
  ];

  const treeEdges = [
    { from: "node-root", to: "node-9" },
    { from: "node-root", to: "node-20" },
    { from: "node-20", to: "node-15" },
    { from: "node-20", to: "node-7" }
  ];

  const isCompleted = state.status === "COMPLETED";

  const isEdgeInWinningPath = (u, v) =>
    winningPathEdges.some(([a, b]) => (a === u && b === v) || (a === v && b === u));

  return (
    <div id="p124-tree-path-canvas">
      {/* Top Metrics Row */}
      <div id="p124-metrics-bar">
        <span id="p124-metric-active-node">
          Visiting: <b>{activeNodeId ? activeNodeId.replace("node-", "Node ") : "None"}</b>
        </span>

        <span id="p124-metric-gains">
          Gains (L / R): <b>{leftGain !== null ? leftGain : "—"} / {rightGain !== null ? rightGain : "—"}</b>
        </span>

        <span id="p124-metric-local-sum">
          Local Path: <b>{localPathSum !== null ? localPathSum : "—"}</b>
        </span>

        <span
          id="p124-metric-max"
          data-status={isCompleted ? "done" : "active"}
        >
          Global Max: <b>{maxSum}</b>
        </span>
      </div>

      <div id="p124-tree-stage">
        {/* Main Tree Card */}
        <div id="p124-tree-visual-card">
          <div id="p124-tree-card-header">
            <span id="p124-tree-header-title">Post-Order Traversal &amp; Maximum Path Tree</span>
            <span id="p124-tree-header-sub">Local Arch = val + max(L, 0) + max(R, 0)</span>
          </div>

          <div id="p124-tree-viewport">
            <svg id="p124-tree-svg-surface" viewBox="0 0 400 240">
              {/* Tree Edges */}
              {treeEdges.map(({ from, to }) => {
                const p1 = treeNodes.find((n) => n.id === from);
                const p2 = treeNodes.find((n) => n.id === to);
                const isWinner = isEdgeInWinningPath(from, to);

                return (
                  <line
                    key={`p124-edge-${from}-${to}`}
                    id={`p124-edge-${from}-${to}`}
                    data-edge-state={isWinner ? "winner" : "normal"}
                    x1={p1.cx}
                    y1={p1.cy}
                    x2={p2.cx}
                    y2={p2.cy}
                  />
                );
              })}

              {/* Tree Nodes */}
              {treeNodes.map((node) => {
                const isActive = activeNodeId === node.id;
                const isWinner = winningPathNodes.includes(node.id);

                let nodeState = "idle";
                if (isWinner) {
                  nodeState = "winner";
                } else if (isActive) {
                  nodeState = "active";
                }

                return (
                  <g key={`p124-tree-g-${node.id}`} id={`p124-g-${node.id}`}>
                    <AnimatePresence mode="popLayout">
                      {isWinner && (
                        <circle
                          key={`p124-halo-${node.val}`}
                          id={`p124-halo-${node.val}`}
                          cx={node.cx}
                          cy={node.cy}
                          r="28"
                        />
                      )}
                    </AnimatePresence>

                    <circle
                      id={`p124-node-${node.val}`}
                      data-node-state={nodeState}
                      cx={node.cx}
                      cy={node.cy}
                      r="22"
                    />

                    <text
                      id={`p124-text-val-${node.val}`}
                      x={node.cx}
                      y={node.cy + 1}
                    >
                      {node.val}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Recursive Evaluation Trace */}
        <div id="p124-trace-calc-card">
          <div id="p124-trace-card-header">
            <span id="p124-trace-header-title">Post-Order Math Inspector</span>
            <span id="p124-trace-header-sub">Calculates sub-tree contribution vs global path</span>
          </div>

          <div id="p124-calc-readout-grid">
            <div id="p124-calc-box-left">
              <span id="p124-calc-title-left">Max Left Gain:</span>
              <span id="p124-calc-val-left">
                {leftGain !== null ? `max(0, ${leftGain}) = ${Math.max(0, leftGain)}` : "Pending"}
              </span>
            </div>

            <div id="p124-calc-box-right">
              <span id="p124-calc-title-right">Max Right Gain:</span>
              <span id="p124-calc-val-right">
                {rightGain !== null ? `max(0, ${rightGain}) = ${Math.max(0, rightGain)}` : "Pending"}
              </span>
            </div>

            <div id="p124-calc-box-arch">
              <span id="p124-calc-title-arch">Arch Path Sum (Local Root):</span>
              <span id="p124-calc-val-arch">
                {localPathSum !== null ? `${localPathSum}` : "Pending"}
              </span>
            </div>

            <div id="p124-calc-box-return">
              <span id="p124-calc-title-return">Return Gain Upward:</span>
              <span id="p124-calc-val-return">
                {returnedGain !== null ? `${returnedGain}` : "Pending"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Result Callout */}
      <AnimatePresence>
        {output && (
          <motion.div
            id="p124-result-callout-box"
            initial={{ opacity: 0, scale: 0.9, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <div id="p124-callout-header-text">{output.label}</div>
            <div id="p124-callout-val-text">{output.value}</div>
            <div id="p124-callout-detail-text">{output.detail}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}