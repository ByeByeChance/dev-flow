export interface GitPlatformPort {
  fetchRefs(repo: string, branches: string[]): Promise<void>;
  createMR(repo: string, source: string, target: string, title: string): Promise<string>;
  mergeMR(repo: string, mrId: string, actor: string): Promise<void>;
  rejectMR(repo: string, mrId: string, reason: string): Promise<void>;
  listBranchCommits(repo: string, branch: string): Promise<string[]>;
}
