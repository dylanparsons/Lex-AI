import React from "react";
import { Select } from "./ui";

export default function ScopeSelect({ scope, setScope, documents, uploads, feed }) {
  const options = [
    { value: "all", label: `All documents (${documents.length})` },
    { value: "upload", label: `Uploaded files (${uploads.length})` },
    { value: "feed", label: `Source feed (${feed.length})` },
  ];
  return <Select label="Documents to analyze" value={scope} onChange={setScope} options={options} />;
}
