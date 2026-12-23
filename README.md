# <img src="./public/logo.png" height="60px" align="center" alt="Flexpa logo"> Flexpa Quickstart

This repository is a companion to Flexpa's [Quickstart guide](https://www.flexpa.com/docs/guides/quickstart) which provides a detailed explanation of how this code example works.

This quickstart shows how to get a patient's health records with their consent: clinical records (lab results, medications, conditions, clinical notes) and claims from health plans, provider EHRs, and the TEFCA nationwide network. It then puts those records in front of an AI agent.

![Flexpa quickstart app](/public/quickstart.png)

## Prerequisites

The quickstart assumes you have [Node.js and npm](https://docs.npmjs.com/downloading-and-installing-node-js-and-npm) already installed. The project is built on Next.js.

Your Flexpa API keys can be found in our [Developer Portal](https://portal.flexpa.com/). Please contact support@flexpa.com if you need keys.

## Clone

First, clone the quickstart repository.

```bash
git clone https://github.com/flexpa/quickstart.git
```

## Setup
Copy the `.env.example` file to `.env` and add your API keys.

```bash
cp .env.example .env
```

You must generate a random value for `SESSION_SECRET` in `.env`. One way is to use the following command:

```bash
openssl rand -base64 32
```

Create your API keys at [portal.flexpa.com](https://portal.flexpa.com) and copy the publishable and secret keys into `.env`. Then back in the Flexpa portal, click application settings and register `http://localhost:3000/callback` as an allowed redirect URI.

## Development

To run the project:

```bash
# Install dependencies
npm install

# Run the development server
npm run dev
```

The application will be available at [http://localhost:3000](http://localhost:3000).

## Health Records Agent (Optional)

The quickstart includes an AI-powered chat assistant at `/chat` that can answer questions about a patient's lab results, medications, conditions, clinical notes, claims, demographics, and insurance coverage. Each tool runs a [ViewDefinition](https://www.flexpa.com/docs/guides/parsing-fhir) through Flexpa's `ViewDefinition/$run` endpoint, so the model gets flat rows instead of raw FHIR. The definitions live in `src/lib/viewDefinitions/`.

To enable it, add an API key to your `.env` file for at least one provider:

```bash
# Anthropic (default)
ANTHROPIC_API_KEY=your-key-here

# or OpenAI
OPENAI_API_KEY=your-key-here
```

The chat route at `src/app/api/chat/route.ts` uses Anthropic by default. You can swap the model by uncommenting the OpenAI import and changing the `model` parameter. The AI SDK supports [many other providers](https://sdk.vercel.ai/docs/foundations/providers-and-models) as well — including Google, Mistral, and more.

This is a minimal implementation to demonstrate the concept — in production, you would likely add more tools, refine the system prompt, implement guardrails, and tailor the agent to your specific use case.

## Health records for your own AI agent

The chat route above is one way to put health records in front of a model. Flexpa also runs a hosted MCP server, so an agent like Claude Code can query a patient's records directly after they authorize through Flexpa Consent:

```bash
claude mcp add flexpa \
  --transport http \
  https://api.flexpa.com/mcp/consent
```

Then run `/mcp` in Claude Code and complete the browser sign-in for `flexpa`.

More on building with patient records and AI:

- [Health records MCP server](https://www.flexpa.com/health-records-mcp-server): tools, resources and auth
- [Set up health records for an AI assistant](https://www.flexpa.com/docs/guides/agents) (docs)
- [Claims data and AI](https://www.flexpa.com/docs/additional-resources/claims-and-ai) (docs)
- [FHIR claims API](https://www.flexpa.com/fhir-claims-api) and [Patient Access API](https://www.flexpa.com/patient-access-api)
- [Health data API sandbox](https://www.flexpa.com/health-data-api-sandbox)

## Agent skill

[`skills/integrate-flexpa/SKILL.md`](skills/integrate-flexpa/SKILL.md) is an [Agent Skill](https://agentskills.io) that teaches coding agents (Claude Code, Codex and others) how to build a Flexpa integration: checking plan coverage in the Endpoint Directory, the Consent PKCE flow, reading records, Patient $pdf and test mode. Copy the folder into your agent's skills directory, or point your agent at this repository.

## Testing

To test the quickstart app: 

1. Open [http://localhost:3000](http://localhost:3000) in your browser
2. Choose how the patient connects:
   - **Launch Search** to pick a health plan, provider, or facility. For clinical records, try an EHR sandbox (Epic, Cerner, Athena) or YourChart.
   - **Verify Identity** to verify with CLEAR and search the TEFCA network.
3. Sign in with a [test mode login](https://www.flexpa.com/docs/test-mode)
4. After authorizing, you're redirected back to `/callback`

The app exchanges the authorization code for a patient access token, then opens the dashboard where you can run FHIR requests and chat with the health records agent.
