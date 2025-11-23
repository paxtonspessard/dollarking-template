# Save Session

Analyze the current conversation and create a tagged session summary optimized for rapid context recovery in future Claude Code sessions.

## What this command does:
- Reviews the entire current conversation 
- Extracts key information using structured tags
- Appends session summary to docs/session-history.md
- Creates searchable institutional memory for context restoration

## Usage:
```
/save-session
```

When you run this command, I will analyze the conversation and create a tagged entry with:

**#ROLE-CONTEXT** - Current company structure and my role (CEO/CTO dynamics)  
**#PROJECT-STATUS** - Development phase, completion %, current focus area  
**#TECHNICAL-DECISION** - Specific technology choices, architecture decisions  
**#RISK-IDENTIFIED** - Technical risks, blockers, concerns flagged  
**#ACTION-ITEM** - Next steps, priorities, immediate tasks  
**#INSIGHT** - Key learnings, strategy shifts, important realizations  
**#SUCCESS-CRITERIA** - How we're measuring progress or completion

This tagging system allows me to quickly scan and restore context when starting fresh terminal sessions, understanding immediately:
- Where we are in the project
- What role I should play
- Current priorities and blockers  
- Recent decisions and their rationale