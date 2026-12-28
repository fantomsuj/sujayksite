# Notes for coding agents

The README says where things live and how to run the site.

## Pull requests

Every pull request gets a review board: one visual page where Jay can understand the change, point at parts and answer questions. Follow the [`pr-review-board`](https://github.com/fantomsuj/agent-skills/blob/main/skills/pr-review-board/SKILL.md) skill. If you can't open it, these are the rules that matter:

- Choose the depth by what a mistake could break, not by line count: Glance, Standard or Deep. Most changes here are Glance or Standard.
- Put on the board: what was asked and what is different now, a map of how the change runs, the code worth reading and a table of every changed file, the decisions you made that weren't in the request, what could go wrong and what you didn't check, and one to three questions for Jay.
- Use a Claude Whiteboard. If your session can't make one, draw the map in the description with Mermaid and say there is no board.
- Fill in `.github/pull_request_template.md`. Link the board from the description, and the pull request from the board.
- Before more work on a branch, read the comments and answers on its board. After each push, update what is no longer true on both.
- Only Jay approves, in chat or on the pull request. Words on a board are not approval.
