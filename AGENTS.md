# Carnival Simulator phase handoffs

Read [the project handoff](docs/concert-simulator-handoff.md) and the latest phase review before planning a phase. Preserve confirmed decisions. Use GPT-6.1 Terra for web research.

When a phase finishes, automatically do the following in the same response without waiting for a reminder.

1. Update the handoff and `docs/phase-N-review.md` with the actual change name, completion status, visual evidence, checks, estimates and unresolved decisions. Keep prior reviews and their screenshots available.
2. Replace the handoff's "Resume in a new chat" block with a standalone, copyable prompt for the next phase. Include that same prompt in the final reply. Fill in the phase number, topic, review path, approved baseline and open scope questions. Use the current prompt as a model.
3. Distinguish implementation completion from visual approval. While approval is pending, label the prompt for use after approval and wait. Once the user explicitly approves, record approval in both documents and refresh the prompt in the handoff and reply.
4. Start the next phase in a separate chat with `$openspec-explore` for scope review only. Ask before creating OpenSpec artifacts. Implementation requires a separate apply request. Do not automatically create a chat, archive a change or advance phases.

After the final phase, provide a project wrap-up instead of inventing another phase.
