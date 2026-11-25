type GitHubFile = {
  path: string;
  content: Buffer | string;
};

type GitHubConfig = {
  token: string;
  owner: string;
  repo: string;
  branch: string;
};

type RefResponse = { object: { sha: string } };
type CommitResponse = { sha: string; tree: { sha: string } };
type BlobResponse = { sha: string };
type TreeResponse = { sha: string };
type TreeEntry = {
  path: string;
  mode: string;
  type: "blob";
  sha: string | null;
};

class GitHubApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "GitHubApiError";
    this.status = status;
  }
}

class BranchConflictError extends Error {}

function getConfig(): GitHubConfig {
  const token = process.env.GITHUB_TOKEN;
  const owner = process.env.GITHUB_OWNER;
  const repo = process.env.GITHUB_REPO;

  if (!token || !owner || !repo) {
    throw new Error(
      "GitHub saving is not configured. Set GITHUB_TOKEN, GITHUB_OWNER, and GITHUB_REPO."
    );
  }

  return {
    token,
    owner,
    repo,
    branch: process.env.GITHUB_BRANCH || "main",
  };
}

async function githubRequest<T>(
  path: string,
  token: string,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(`https://api.github.com${path}`, {
    ...init,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
    },
  });

  if (!response.ok) {
    let message = `GitHub API error (${response.status}).`;
    try {
      const data: unknown = await response.json();
      if (
        typeof data === "object" &&
        data !== null &&
        "message" in data &&
        typeof data.message === "string"
      ) {
        message = `GitHub API error: ${data.message}`;
      }
    } catch {
      // Keep the status-based message when the body is not JSON.
    }
    throw new GitHubApiError(message, response.status);
  }

  return (await response.json()) as T;
}

async function commitOnce(
  files: GitHubFile[],
  message: string,
  config: GitHubConfig,
  deletedPaths?: string[]
): Promise<string> {
  const repoPath = `/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(
    config.repo
  )}`;
  const branch = encodeURIComponent(config.branch);
  const refPath = `${repoPath}/git/ref/heads/${branch}`;
  const refsPath = `${repoPath}/git/refs/heads/${branch}`;

  const ref = await githubRequest<RefResponse>(refPath, config.token);
  const latestSha = ref.object.sha;

  const parent = await githubRequest<CommitResponse>(
    `${repoPath}/git/commits/${latestSha}`,
    config.token
  );

  const treeEntries: TreeEntry[] = await Promise.all(
    files.map(async (file): Promise<TreeEntry> => {
      const buffer = Buffer.isBuffer(file.content)
        ? file.content
        : Buffer.from(file.content, "utf8");

      const blob = await githubRequest<BlobResponse>(
        `${repoPath}/git/blobs`,
        config.token,
        {
          method: "POST",
          body: JSON.stringify({
            content: buffer.toString("base64"),
            encoding: "base64",
          }),
        }
      );

      return {
        path: file.path,
        mode: "100644",
        type: "blob",
        sha: blob.sha,
      };
    })
  );

  if (deletedPaths) {
    for (const deletedPath of deletedPaths) {
      treeEntries.push({
        path: deletedPath,
        mode: "100644",
        type: "blob",
        sha: null,
      });
    }
  }

  const tree = await githubRequest<TreeResponse>(
    `${repoPath}/git/trees`,
    config.token,
    {
      method: "POST",
      body: JSON.stringify({
        base_tree: parent.tree.sha,
        tree: treeEntries,
      }),
    }
  );

  const commit = await githubRequest<CommitResponse>(
    `${repoPath}/git/commits`,
    config.token,
    {
      method: "POST",
      body: JSON.stringify({
        message,
        tree: tree.sha,
        parents: [latestSha],
      }),
    }
  );

  try {
    await githubRequest<RefResponse>(refsPath, config.token, {
      method: "PATCH",
      body: JSON.stringify({ sha: commit.sha, force: false }),
    });
  } catch (error) {
    if (error instanceof GitHubApiError && error.status === 422) {
      throw new BranchConflictError(
        "The branch changed while saving. Retrying with the latest commit."
      );
    }
    throw error;
  }

  return commit.sha;
}

/**
 * Commit one or more files to GitHub as a single atomic commit using the
 * Git Data API. Retries the whole operation once if the branch moved.
 */
export async function commitToGitHub(
  files: GitHubFile[],
  message: string,
  deletedPaths?: string[]
): Promise<string> {
  if (files.length === 0) return "";

  const config = getConfig();

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      return await commitOnce(files, message, config, deletedPaths);
    } catch (error) {
      if (error instanceof BranchConflictError && attempt === 0) {
        continue;
      }
      throw error;
    }
  }

  throw new Error("Could not save to GitHub after a conflict. Please try again.");
}
