import { createGitHubChannel } from '@flue/github';
import { defineTool, dispatch } from '@flue/runtime';
import { Octokit } from '@octokit/rest';
import issueTriager from '../agents/issue-triager.ts';

export const client = new Octokit({
  auth: process.env.GITHUB_TOKEN,
});

export const channel = createGitHubChannel({
  webhookSecret: process.env.GITHUB_WEBHOOK_SECRET!,

  // Webhook path: /channels/github/webhook
  async webhook({ delivery }) {
    if (delivery.name === 'issues' && ['opened', 'reopened', 'edited'].includes(delivery.payload.action)) {
      const { repository, issue } = delivery.payload;
      const issueRef = {
        owner: repository.owner.login,
        repo: repository.name,
        issueNumber: issue.number,
      };

      await dispatch(issueTriager, {
        id: channel.conversationKey(issueRef),
        input: {
          type: 'github.issue.triage_requested',
          deliveryId: delivery.deliveryId,
          installationId: delivery.payload.installation?.id,
          action: delivery.payload.action,
          issue: {
            ...issueRef,
            title: issue.title,
            body: issue.body,
            url: issue.html_url,
            labels: issue.labels?.map((label) => (typeof label === 'string' ? label : label.name)) ?? [],
            state: issue.state,
          },
          sender: delivery.payload.sender.login,
        },
      });
    }
  },
});

export function commentOnIssue(ref: { owner: string; repo: string; issueNumber: number }) {
  return defineTool({
    name: 'comment_on_github_issue',
    description: 'Comment on the GitHub issue bound to this agent session.',
    parameters: {
      type: 'object',
      properties: {
        body: { type: 'string', minLength: 1 },
      },
      required: ['body'],
      additionalProperties: false,
    },
    async execute({ body }) {
      const result = await client.rest.issues.createComment({
        owner: ref.owner,
        repo: ref.repo,
        issue_number: ref.issueNumber,
        body,
      });

      return JSON.stringify({ commentId: result.data.id, url: result.data.html_url });
    },
  });
}
