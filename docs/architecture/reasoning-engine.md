# Reasoning Engine (Draft)

This document outlines the *conceptual* reasoning flow for the Agentic CMS orchestrator. The current repository does not include a production orchestrator implementation; the playground uses a lightweight local orchestrator in `playground/lib/orchestrator.ts`.

## Goals

- Convert natural language prompts into structured intent.
- Generate a step-by-step execution plan.
- Select the best agent for the task.
- Execute steps with human-in-the-loop checkpoints.

## High-Level Flow

1. Prompt ingestion
2. Intent parsing
3. Agent selection
4. Plan generation
5. Execution
6. Trace and audit logging

## Status

- This is a design placeholder to keep documentation links intact.
- Implementation work should live in a dedicated service repo or a new package in this repo.
