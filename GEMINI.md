# Grocery App — Gemini Workspace

This workspace's coding standards, architecture, and rules are defined in the existing Claude Code configuration files. These are the absolute source of truth for this project:

- [CLAUDE.md](./CLAUDE.md) (Top-level mandates and entry points)
- [.claude/rules.md](./.claude/rules.md) (Engineering rules and conventions)
- [.claude/ARCHITECTURE.md](./.claude/ARCHITECTURE.md) (System architecture and data flow)
- [.claude/planning-protocol.md](./.claude/planning-protocol.md) (Mandatory planning workflow)

## Instructions for Gemini

1. **Read the Reference Files**: Always read and follow the files listed above at the start of every session.
2. **Follow Workflow Files**: Consult the workflows in [.agents/workflows/](./.agents/workflows/) for common operations (saving, committing, etc.).
3. **No Redundancy**: Do not duplicate or reinterpret the rules from the `.claude/` directory in this file.
4. **Planning Adaptation**: See [.gemini/PLANNING_ADAPTATION.md](./.gemini/PLANNING_ADAPTATION.md) for Gemini-specific notes on the planning protocol.
