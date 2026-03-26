import type { ParseIssue } from '../model/types';

function formatIssue(issue: ParseIssue) {
  const columnText = typeof issue.column === 'number' ? `, column ${issue.column}` : '';
  return `Line ${issue.line}${columnText}: ${issue.message}`;
}

export class LpParseError extends Error {
  issues: ParseIssue[];

  constructor(issueOrIssues: ParseIssue | ParseIssue[]) {
    const issues = Array.isArray(issueOrIssues) ? issueOrIssues : [issueOrIssues];
    super(formatIssue(issues[0]));
    this.name = 'LpParseError';
    this.issues = issues;
  }
}
