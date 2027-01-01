"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  BadgeCheck,
  Code2,
  ExternalLink,
  FileCode2,
  Folder,
  GitBranch,
  Link2,
  RefreshCw,
} from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { isHttpUrl } from "@/lib/validate";
import type { GithubConnection, RepoFile, RepoTreeItem } from "@/lib/models";
import { EmptyState, FieldError, Modal } from "@/components/Modal";
import { SkeletonLine } from "@/components/Skeleton";
import { toast } from "@/components/Toast";

function branchOf(
  connection: GithubConnection | null | undefined,
): string | undefined {
  return (
    connection?.metadata?.branch ??
    connection?.metadata?.defaultBranch ??
    undefined
  );
}

function repoWebUrl(connection: GithubConnection): string {
  const fromMeta = connection.metadata?.repoUrl;
  if (fromMeta) return fromMeta;
  if (connection.externalId.startsWith("http")) return connection.externalId;
  return `https://github.com/${connection.externalId}`;
}

function repoSlugPath(connection: GithubConnection): string {
  if (!connection.externalId.startsWith("http"))
    return connection.externalId.replace(/\.git$/, "");
  try {
    return new URL(repoWebUrl(connection)).pathname
      .replace(/^\//, "")
      .replace(/\.git$/, "");
  } catch {
    return connection.externalId;
  }
}

function formatSize(size: number | null): string {
  if (size === null) return "size unknown";
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback;
}

export function CodeWorkspace({ slug }: { slug: string }) {
  const [connection, setConnection] = useState<GithubConnection | null>(null);
  const [connectionLoading, setConnectionLoading] = useState(true);
  const [connectionError, setConnectionError] = useState<string | null>(null);

  const [repoUrl, setRepoUrl] = useState("");
  const [branchInput, setBranchInput] = useState("");
  const [token, setToken] = useState("");
  const [urlError, setUrlError] = useState<string | null>(null);
  const [connectError, setConnectError] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);

  const [showDisconnect, setShowDisconnect] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [disconnectError, setDisconnectError] = useState<string | null>(null);

  const [items, setItems] = useState<RepoTreeItem[]>([]);
  const [currentPath, setCurrentPath] = useState("");
  const [treeLoading, setTreeLoading] = useState(false);
  const [treeError, setTreeError] = useState<string | null>(null);

  const [selectedFile, setSelectedFile] = useState<RepoFile | null>(null);
  const [editorContent, setEditorContent] = useState("");
  const [fileLoading, setFileLoading] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [lastFilePath, setLastFilePath] = useState<string | null>(null);
  const [commitMessage, setCommitMessage] = useState("");
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const treeRequestRef = useRef(0);
  const fileRequestRef = useRef(0);

  const loadTree = useCallback(
    async (path: string, refBranch?: string) => {
      const requestId = ++treeRequestRef.current;
      setTreeLoading(true);
      setTreeError(null);
      try {
        const { items: next } = await api.integrations.codeTree(slug, {
          path: path || undefined,
          ref: refBranch,
        });
        if (treeRequestRef.current !== requestId) return;
        setItems(next);
        setCurrentPath(path);
      } catch (e) {
        if (treeRequestRef.current !== requestId) return;
        setTreeError(
          errorMessage(
            e,
            "We could not load this folder. Check the connection and try again.",
          ),
        );
      } finally {
        if (treeRequestRef.current === requestId) setTreeLoading(false);
      }
    },
    [slug],
  );

  const loadConnection = useCallback(async () => {
    setConnectionLoading(true);
    setConnectionError(null);
    try {
      const { connection: next } =
        await api.integrations.githubConnection(slug);
      setConnection(next);
      if (next) {
        setCurrentPath("");
        setSelectedFile(null);
        setEditorContent("");
        await loadTree("", branchOf(next));
      }
      return next;
    } catch (e) {
      setConnection(null);
      setConnectionError(
        errorMessage(
          e,
          "We could not load the repository connection. Try again.",
        ),
      );
      return null;
    } finally {
      setConnectionLoading(false);
    }
  }, [slug, loadTree]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      setConnectionLoading(true);
      setConnectionError(null);
      try {
        const { connection: next } =
          await api.integrations.githubConnection(slug);
        if (cancelled) return;
        setConnection(next);
        if (next) await loadTree("", branchOf(next));
      } catch (e) {
        if (cancelled) return;
        setConnection(null);
        setConnectionError(
          errorMessage(
            e,
            "We could not load the repository connection. Try again.",
          ),
        );
      } finally {
        if (!cancelled) setConnectionLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [slug, loadTree]);

  const openFile = useCallback(
    async (path: string, refBranch?: string) => {
      const requestId = ++fileRequestRef.current;
      setLastFilePath(path);
      setFileLoading(true);
      setFileError(null);
      setSaveError(null);
      try {
        const { file } = await api.integrations.codeFile(slug, {
          path,
          ref: refBranch,
        });
        if (fileRequestRef.current !== requestId) return;
        setPreview(false);
        setSelectedFile(file);
        setEditorContent(file.content);
        setCommitMessage(`Update ${file.path} via Avera`);
      } catch (e) {
        if (fileRequestRef.current !== requestId) return;
        setFileError(
          errorMessage(e, "We could not open this file. Try again."),
        );
      } finally {
        if (fileRequestRef.current === requestId) setFileLoading(false);
      }
    },
    [slug],
  );

  async function handleConnect() {
    const url = repoUrl.trim();
    setUrlError(null);
    setConnectError(null);
    if (!url) {
      setUrlError("Enter a repository URL.");
      return;
    }
    if (!isHttpUrl(url)) {
      setUrlError("Enter a full link that starts with https://");
      return;
    }
    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      setUrlError("Enter a full link that starts with https://");
      return;
    }
    if (
      parsed.hostname !== "github.com" &&
      parsed.hostname !== "www.github.com"
    ) {
      setUrlError(
        "Enter a github.com repository link, for example https://github.com/owner/repo.",
      );
      return;
    }
    const segments = parsed.pathname.split("/").filter(Boolean);
    if (segments.length < 2) {
      setUrlError(
        "Enter a repository link with an owner and a repo, for example https://github.com/owner/repo.",
      );
      return;
    }
    setConnecting(true);
    try {
      const trimmedBranch = branchInput.trim();
      const { connection: next } = await api.integrations.githubConnect(slug, {
        repoUrl: url,
        ...(trimmedBranch ? { branch: trimmedBranch } : {}),
        ...(token ? { token } : {}),
      });
      setToken("");
      setConnection(next);
      setCurrentPath("");
      setSelectedFile(null);
      setEditorContent("");
      setSaveError(null);
      toast(
        next.externalId
          ? `Connected to ${next.externalId}.`
          : "Repository connected.",
      );
      await loadTree("", branchOf(next));
    } catch (e) {
      setConnectError(
        errorMessage(
          e,
          "We could not connect this repository. Check the link and try again.",
        ),
      );
    } finally {
      setConnecting(false);
    }
  }

  async function handleDisconnect() {
    setDisconnecting(true);
    setDisconnectError(null);
    try {
      await api.integrations.githubDisconnect(slug);
      setConnection(null);
      setShowDisconnect(false);
      setItems([]);
      setCurrentPath("");
      setSelectedFile(null);
      setEditorContent("");
      setCommitMessage("");
      setTreeError(null);
      setFileError(null);
      setSaveError(null);
      toast("Repository disconnected.");
    } catch (e) {
      setDisconnectError(
        errorMessage(e, "We could not disconnect this repository. Try again."),
      );
    } finally {
      setDisconnecting(false);
    }
  }

  const [creatingFile, setCreatingFile] = useState(false);
  const [fileName, setFileName] = useState("");
  const [preview, setPreview] = useState(false);
  const dirty = selectedFile !== null && editorContent !== selectedFile.content;
  const branch = branchOf(connection);
  useEffect(() => {
    if (!dirty) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function handleSave() {
    if (!selectedFile || !dirty || saving) return;
    const message = commitMessage.trim();
    if (!message) {
      setSaveError("Add a commit message.");
      return;
    }
    setSaveError(null);
    setSaving(true);
    try {
      await api.integrations.saveCodeFile(slug, {
        path: selectedFile.path,
        content: editorContent,
        message,
        ...(branch ? { branch } : {}),
        ...(selectedFile.sha ? { sha: selectedFile.sha } : {}),
      });
      toast(
        branch ? `Committed to ${branch}.` : "Committed to the default branch.",
      );
      const savedPath = selectedFile.path;
      const savedBranch = branch;
      const levelPath = currentPath;
      await openFile(savedPath, savedBranch);
      await loadTree(levelPath, savedBranch);
    } catch (e) {
      setSaveError(errorMessage(e, "We could not save this file. Try again."));
    } finally {
      setSaving(false);
    }
  }

  function handleDiscard() {
    if (!selectedFile) return;
    setEditorContent(selectedFile.content);
    setSaveError(null);
    setCommitMessage(`Update ${selectedFile.path} via Avera`);
  }

  function handleEditorKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key !== "Tab") return;
    e.preventDefault();
    const target = e.currentTarget;
    const start = target.selectionStart ?? editorContent.length;
    const end = target.selectionEnd ?? start;
    setEditorContent((prev) => `${prev.slice(0, start)}  ${prev.slice(end)}`);
    requestAnimationFrame(() => {
      try {
        target.setSelectionRange(start + 2, start + 2);
      } catch {
        // Editor may have unmounted.
      }
    });
  }

  if (connectionLoading) {
    return (
      <div
        className="panel panel-spaced-sm"
        role="status"
        aria-live="polite"
        aria-label="Loading repository connection"
      >
        <SkeletonLine width="35%" height={14} />
        <div style={{ height: 12 }} />
        <SkeletonLine width="70%" />
        <div style={{ height: 8 }} />
        <SkeletonLine width="55%" />
      </div>
    );
  }

  if (connectionError) {
    return (
      <div className="panel panel-spaced-sm" role="alert">
        <div className="eyebrow-muted-tight mb-12">Repositories</div>
        <h2 className="mono-xl mb-12">
          We could not load the repository connection.
        </h2>
        <p className="muted-body mb-16">{connectionError}</p>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => void loadConnection()}
        >
          <RefreshCw size={14} /> Retry
        </button>
      </div>
    );
  }

  if (!connection) {
    return (
      <div className="panel panel-spaced-sm">
        <div className="eyebrow-muted-tight mb-12">Source and repositories</div>
        <h2 className="mono-xl mb-12">Connect a GitHub repository.</h2>
        <p className="muted-body mb-16">
          Browse files, edit code, and commit changes from this Space without
          leaving Avera.
        </p>
        <div className="stack stack-16">
          <div className="field">
            <label htmlFor="code-repo-url">Repository URL</label>
            <input
              id="code-repo-url"
              className="input"
              type="url"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="https://github.com/owner/repo"
              disabled={connecting}
              aria-describedby={urlError ? "code-repo-url-error" : undefined}
            />
            {urlError ? (
              <span id="code-repo-url-error">
                <FieldError message={urlError} />
              </span>
            ) : null}
          </div>
          <div className="field">
            <label htmlFor="code-branch">Branch (optional)</label>
            <input
              id="code-branch"
              className="input"
              value={branchInput}
              onChange={(e) => setBranchInput(e.target.value)}
              placeholder="Default branch"
              disabled={connecting}
            />
          </div>
          <div className="field">
            <label htmlFor="code-token">Access token (optional)</label>
            <input
              id="code-token"
              className="input"
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              autoComplete="off"
              disabled={connecting}
              aria-describedby="code-token-help"
              placeholder="Fine-grained token"
            />
            <p id="code-token-help" className="muted-xs">
              Use a fine-grained token with Contents read and write access for
              this repository: read to browse files, write to commit edits from
              Avera. The token is stored encrypted on the server and never shown
              again.
            </p>
          </div>
          <FieldError message={connectError} />
          <div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => void handleConnect()}
              disabled={connecting}
            >
              <Link2 size={14} />{" "}
              {connecting ? "Connecting..." : "Connect repository"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const repoUrlWeb = repoWebUrl(connection);
  const githubDevUrl = `https://github.dev/${repoSlugPath(connection)}`;
  const segments = currentPath ? currentPath.split("/").filter(Boolean) : [];
  const rootLabel =
    repoSlugPath(connection).split("/").filter(Boolean).pop() ??
    connection.externalId;

  return (
    <div className="stack stack-16">
      <div className="panel panel-spaced-sm">
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 12,
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <div className="row-8" style={{ flexWrap: "wrap" }}>
              <a
                className="mono-xl"
                href={repoUrlWeb}
                target="_blank"
                rel="noreferrer"
                aria-label={`Open ${connection.externalId} on GitHub`}
                style={{ color: "var(--ink)", textDecoration: "none" }}
              >
                {connection.externalId}
                <ExternalLink
                  size={14}
                  aria-hidden
                  style={{ marginLeft: 6, verticalAlign: "text-top" }}
                />
              </a>
              {branch ? (
                <span className="status-chip">
                  <GitBranch size={12} /> {branch}
                </span>
              ) : null}
              {connection.metadata?.verified ? (
                <span className="status-chip status-chip-green">
                  <BadgeCheck size={12} /> Verified
                </span>
              ) : null}
            </div>
            <p className="muted-sm mt-8">
              {branch
                ? `Editing branch ${branch}.`
                : "Using the repository default branch."}
            </p>
          </div>
          <div className="row-8" style={{ flexWrap: "wrap" }}>
            <a
              className="btn btn-sm"
              href={
                repoUrlWeb +
                "/commits/" +
                (branch ? encodeURIComponent(branch) : "")
              }
              target="_blank"
              rel="noreferrer"
            >
              History
            </a>
            <a
              className="btn btn-sm"
              href={repoUrlWeb}
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLink size={14} /> Open in GitHub
            </a>
            <a
              className="btn btn-sm"
              href={githubDevUrl}
              target="_blank"
              rel="noreferrer"
            >
              <Code2 size={14} /> Open in github.dev
            </a>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setDisconnectError(null);
                setShowDisconnect(true);
              }}
            >
              Disconnect
            </button>
          </div>
        </div>
      </div>

      <div className="code-shell">
        <div className="code-tree">
          <div className="row between mb-12">
            <strong>Files</strong>
            <button
              className="btn btn-sm"
              disabled={saving || fileLoading || dirty}
              onClick={() => setCreatingFile(!creatingFile)}
            >
              {creatingFile ? "Cancel" : "+ New file"}
            </button>
          </div>
          {creatingFile && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const name = fileName.trim();
                if (
                  !name ||
                  name === "." ||
                  name === ".." ||
                  dirty ||
                  fileLoading ||
                  saving ||
                  name.includes("/") ||
                  name.includes("\\")
                )
                  return;
                if (items.some((item) => item.name === name)) {
                  toast("That name already exists in this folder.", "error");
                  return;
                }
                const path = [currentPath, name].filter(Boolean).join("/");
                setSelectedFile({ path, sha: null, content: "", size: 0 });
                setEditorContent("");
                setCommitMessage("Create " + path);
                setFileName("");
                setCreatingFile(false);
                setFileError(null);
                setSaveError(null);
                setPreview(false);
              }}
            >
              <input
                required
                className="input"
                aria-label="File name"
                placeholder="File name"
                pattern="[^/\\]+"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
              />
              <button className="btn btn-sm" disabled={dirty}>
                Create draft
              </button>
            </form>
          )}
          <nav
            aria-label="File path"
            className="row-8 mb-12"
            style={{ flexWrap: "wrap" }}
          >
            <button
              type="button"
              className={`btn btn-ghost btn-sm ${currentPath === "" ? "active" : ""}`}
              onClick={() => void loadTree("", branch)}
              aria-label="Go to repository root"
              aria-current={currentPath === "" ? "page" : undefined}
            >
              {rootLabel}
            </button>
            {segments.map((segment, i) => {
              const targetPath = segments.slice(0, i + 1).join("/");
              return (
                <span key={targetPath} className="row-8">
                  <span aria-hidden="true" className="muted-xs">
                    /
                  </span>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => void loadTree(targetPath, branch)}
                    aria-label={`Go to ${targetPath}`}
                    aria-current={
                      i === segments.length - 1 ? "page" : undefined
                    }
                  >
                    {segment}
                  </button>
                </span>
              );
            })}
          </nav>
          {treeLoading ? (
            <div role="status" aria-live="polite" aria-label="Loading files">
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} style={{ marginBottom: 10 }}>
                  <SkeletonLine width={i % 2 === 0 ? "80%" : "60%"} />
                </div>
              ))}
            </div>
          ) : treeError ? (
            <div role="alert">
              <p className="muted-body mb-12">{treeError}</p>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => void loadTree(currentPath, branch)}
              >
                <RefreshCw size={12} /> Retry
              </button>
            </div>
          ) : items.length === 0 ? (
            <div>
              <EmptyState
                title="This repository is empty"
                hint="No files on this branch yet. Add files in GitHub or github.dev, then refresh."
              />
              <button
                type="button"
                className="btn btn-ghost btn-sm mt-8"
                onClick={() => void loadTree(currentPath, branch)}
              >
                <RefreshCw size={12} /> Refresh
              </button>
            </div>
          ) : (
            <div className="stack stack-8">
              {items.map((item) => (
                <button
                  key={item.path}
                  disabled={saving}
                  type="button"
                  className={`code-tree-item ${selectedFile?.path === item.path ? "active" : ""}`}
                  onClick={() => {
                    if (item.type === "dir") void loadTree(item.path, branch);
                    else if (
                      !dirty ||
                      window.confirm(
                        "Discard your uncommitted changes and open this file?",
                      )
                    )
                      void openFile(item.path, branch);
                  }}
                  aria-label={
                    item.type === "dir"
                      ? `Open folder ${item.name}`
                      : `Open file ${item.name}`
                  }
                  title={item.path}
                >
                  {item.type === "dir" ? (
                    <Folder size={14} aria-hidden />
                  ) : (
                    <FileCode2 size={14} aria-hidden />
                  )}
                  <span
                    style={{
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {item.name}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="code-main">
          <div className="code-path">
            {selectedFile
              ? `${selectedFile.path} · ${formatSize(selectedFile.size)}${dirty ? " · Modified" : ""}`
              : "No file selected"}
          </div>
          {fileLoading ? (
            <div
              className="panel-spaced-sm"
              role="status"
              aria-live="polite"
              aria-label="Loading file"
            >
              <SkeletonLine width="90%" />
              <div style={{ height: 8 }} />
              <SkeletonLine width="75%" />
              <div style={{ height: 8 }} />
              <SkeletonLine width="85%" />
            </div>
          ) : fileError ? (
            <div className="panel-spaced-sm" role="alert">
              <p className="muted-body mb-12">{fileError}</p>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() =>
                  lastFilePath && void openFile(lastFilePath, branch)
                }
              >
                <RefreshCw size={12} /> Retry
              </button>
            </div>
          ) : selectedFile ? (
            <>
              {/\.html?$/i.test(selectedFile.path) && (
                <button
                  className="btn btn-sm"
                  onClick={() => setPreview(!preview)}
                >
                  {preview ? "Edit HTML" : "Preview HTML"}
                </button>
              )}
              {preview && /\.html?$/i.test(selectedFile.path) ? (
                <iframe
                  className="code-preview"
                  title="Static HTML preview"
                  sandbox=""
                  referrerPolicy="no-referrer"
                  srcDoc={
                    "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'\">" +
                    editorContent
                  }
                />
              ) : (
                <div className="editor-pane">
                  <pre aria-hidden="true">
                    {editorContent
                      .split("\n")
                      .map((_, i) => i + 1)
                      .join("\n")}
                  </pre>
                  <textarea
                    wrap="off"
                    readOnly={saving}
                    onScroll={(e) => {
                      const gutter = e.currentTarget.previousElementSibling;
                      if (gutter) gutter.scrollTop = e.currentTarget.scrollTop;
                    }}
                    className="code-editor"
                    value={editorContent}
                    onChange={(e) => setEditorContent(e.target.value)}
                    onKeyDown={handleEditorKeyDown}
                    spellCheck={false}
                    aria-label={`Edit ${selectedFile.path}`}
                  />
                </div>
              )}
              <div className="panel-spaced-sm" style={{ paddingBottom: 0 }}>
                <FieldError message={saveError} />
              </div>
              <div className="code-bar">
                <label htmlFor="code-commit-message" className="muted-xs">
                  Commit message
                </label>
                <input
                  id="code-commit-message"
                  className="input"
                  style={{ flex: 1, minWidth: 180 }}
                  value={commitMessage}
                  onChange={(e) => setCommitMessage(e.target.value)}
                  placeholder={`Update ${selectedFile.path} via Avera`}
                  aria-label="Commit message"
                />
                {dirty ? (
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => {
                      if (window.confirm("Discard your changes to this file?"))
                        handleDiscard();
                    }}
                    disabled={saving}
                  >
                    Discard
                  </button>
                ) : null}
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => void handleSave()}
                  disabled={!dirty || saving || !commitMessage.trim()}
                >
                  {saving ? "Committing…" : "Commit changes"}
                </button>
              </div>
            </>
          ) : (
            <div className="panel-spaced-sm">
              <p className="muted-body">
                Select a file from the tree to view and edit it here.
              </p>
            </div>
          )}
        </div>
      </div>

      {showDisconnect ? (
        <Modal
          title="Disconnect repository?"
          onClose={() => !disconnecting && setShowDisconnect(false)}
        >
          <p className="muted-body mb-16">
            Disconnect {connection.externalId} from this Space? Files and commit
            history on GitHub stay exactly as they are. Avera will no longer be
            able to browse or commit to this repository, and the stored token
            for this connection will be removed.
          </p>
          <FieldError message={disconnectError} />
          <div className="row-8 mt-16">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setShowDisconnect(false)}
              disabled={disconnecting}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => void handleDisconnect()}
              disabled={disconnecting}
            >
              {disconnecting ? "Disconnecting..." : "Confirm disconnect"}
            </button>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
