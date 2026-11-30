import React from "react";
import { Play } from "lucide-react";
import { Button, Spinner } from "./ui";

export default function RunButton({ analysis, onRun, disabled }) {
  return (
    <Button variant="primary" onClick={onRun} disabled={disabled || analysis.loading}>
      {analysis.loading ? (
        <>
          <Spinner /> Analyzing <span className="tabular">{analysis.elapsed}s</span>
        </>
      ) : (
        <>
          <Play size={14} className="fill-white" /> {analysis.result ? "Run again" : "Run analysis"}
        </>
      )}
    </Button>
  );
}
