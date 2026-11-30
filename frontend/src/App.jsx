import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  fetchDocumentFeed, fetchModels, analyzeDocuments, fetchUploads, uploadDocuments, deleteUpload, errorMessage,
} from "./api/client";
import Sidebar, { NAV } from "./components/Sidebar";
import DashboardPage from "./pages/DashboardPage";
import DocumentsPage from "./pages/DocumentsPage";
import AnalysisPage from "./pages/AnalysisPage";
import AuditLogPage from "./pages/AuditLogPage";
import SettingsPage from "./pages/SettingsPage";

const POLL_INTERVAL = 30000;
const PAGES = NAV.map((n) => n.id);
const pageFromHash = () => {
  const h = window.location.hash.replace("#", "");
  return PAGES.includes(h) ? h : "dashboard";
};

export default function App() {
  const [page, setPage] = useState(pageFromHash);

  // source feed
  const [feed, setFeed] = useState([]);
  const [feedLoading, setFeedLoading] = useState(true);
  const [feedError, setFeedError] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [live, setLive] = useState(true);

  // uploaded files
  const [uploads, setUploads] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadErrors, setUploadErrors] = useState([]);

  // model + analysis
  const [llm, setLlm] = useState(null);
  const [model, setModel] = useState("");
  const [workflow, setWorkflow] = useState("legal-risk-review");
  const [scope, setScope] = useState("all");   // all | upload | feed
  const [analysis, setAnalysis] = useState({ result: null, batch: {}, loading: false, error: null, elapsed: 0, finishedAt: null });
  const timer = useRef(null);

  useEffect(() => {
    const onHash = () => { setPage(pageFromHash()); window.scrollTo(0, 0); };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    document.title = `${NAV.find((n) => n.id === page)?.label} · Lex-AI`;
  }, [page]);

  const loadFeed = useCallback(async () => {
    try {
      const data = await fetchDocumentFeed(10);
      setFeed(data.documents);
      setLastUpdate(new Date());
      setFeedError(null);
    } catch (e) {
      setFeedError(errorMessage(e));
    } finally {
      setFeedLoading(false);
    }
  }, []);

  const loadUploads = useCallback(async () => {
    try {
      const data = await fetchUploads();
      setUploads(data.documents);
    } catch (e) {
      console.error("Couldn't load uploads:", e);
    }
  }, []);

  const loadModels = useCallback(() =>
    fetchModels()
      .then((info) => {
        setLlm(info);
        setModel((m) => m || info.default_model);
      })
      .catch(() => setLlm({ provider: "unknown", models: [], reachable: false })), []);

  useEffect(() => { loadFeed(); loadUploads(); loadModels(); }, [loadFeed, loadUploads, loadModels]);

  useEffect(() => {
    if (!live) return;
    const id = setInterval(loadFeed, POLL_INTERVAL);
    return () => clearInterval(id);
  }, [live, loadFeed]);

  const addFiles = useCallback(async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    setUploading(true);
    setUploadErrors([]);
    try {
      const result = await uploadDocuments(files);
      setUploads((prev) => [...result.documents, ...prev]);
      setUploadErrors(result.errors || []);
    } catch (e) {
      const detail = e?.response?.data?.detail;
      setUploadErrors(Array.isArray(detail) ? detail : [{ filename: "Upload", error: errorMessage(e) }]);
    } finally {
      setUploading(false);
    }
  }, []);

  const removeUpload = useCallback(async (id) => {
    try {
      await deleteUpload(id);
      setUploads((prev) => prev.filter((d) => d.id !== id));
    } catch (e) {
      setUploadErrors([{ filename: "Delete", error: errorMessage(e) }]);
    }
  }, []);

  const documents = useMemo(() => [...uploads, ...feed], [uploads, feed]);
  const scopeDocs = scope === "upload" ? uploads : scope === "feed" ? feed : documents;

  const runAnalysis = useCallback(async () => {
    if (!scopeDocs.length || analysis.loading) return;
    const batch = scopeDocs;
    setAnalysis((a) => ({ ...a, loading: true, error: null, elapsed: 0 }));
    timer.current = setInterval(() => setAnalysis((a) => ({ ...a, elapsed: a.elapsed + 1 })), 1000);
    try {
      const result = await analyzeDocuments(batch, workflow, model);
      setAnalysis({
        result,
        batch: Object.fromEntries(batch.map((d) => [d.id, d])),
        loading: false, error: null, elapsed: 0, finishedAt: new Date(),
      });
    } catch (e) {
      setAnalysis((a) => ({ ...a, loading: false, error: errorMessage(e) }));
    } finally {
      clearInterval(timer.current);
    }
  }, [scopeDocs, workflow, model, analysis.loading]);

  const scores = useMemo(
    () => Object.fromEntries((analysis.result?.document_scores || []).map((s) => [s.doc_id, s])),
    [analysis.result]
  );

  const ctx = {
    documents, feed, uploads, feedLoading, feedError, lastUpdate, live, setLive, loadFeed,
    uploading, uploadErrors, setUploadErrors, addFiles, removeUpload,
    llm, loadModels, model, setModel, workflow, setWorkflow, scope, setScope, scopeDocs,
    analysis, runAnalysis, scores,
  };

  const Page = { dashboard: DashboardPage, documents: DocumentsPage, analysis: AnalysisPage,
                 audit: AuditLogPage, settings: SettingsPage }[page];

  return (
    <div className="min-h-full">
      <Sidebar page={page} llm={llm} model={model} />
      <main className="md:pl-60">
        <div className="mx-auto max-w-[1240px] px-4 py-6 sm:px-8 sm:py-8">
          <Page {...ctx} />
        </div>
      </main>
    </div>
  );
}
