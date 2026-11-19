export interface GitHubProfile {
  login: string;
  name: string;
  avatarUrl: string;
  bio: string;
  location: string;
  htmlUrl: string;
  publicRepos: number;
  followers: number;
  updatedAt: string;
}

export interface GitHubRepoMeta {
  name: string;
  fullName: string;
  htmlUrl: string;
  homepage: string | null;
  description: string;
  language: string | null;
  stars: number;
  forks: number;
  pushedAt: string;
  topics: string[];
}

export type GitHubSnapshotSource = 'live-api' | 'session-cache' | 'local-snapshot';

export interface GitHubSnapshot {
  fetchedAt: string;
  source: GitHubSnapshotSource;
  profile: GitHubProfile;
  repos: Record<string, GitHubRepoMeta>;
}

export type GitHubSnapshotFile = Omit<GitHubSnapshot, 'source'>;
