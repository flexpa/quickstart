import { anthropic } from '@ai-sdk/anthropic';
// import { openai } from '@ai-sdk/openai';
import { createAgentUIStreamResponse, ToolLoopAgent, tool } from 'ai';
import { z } from 'zod';
import { getSession } from '@/lib/session';
import { clinicalNotes } from '@/lib/viewDefinitions/clinicalNotes';
import { conditions } from '@/lib/viewDefinitions/conditions';
import { coverageDetails } from '@/lib/viewDefinitions/coverageDetails';
import { eobDetailsUnified } from '@/lib/viewDefinitions/eobDetailsUnified';
import { labResults } from '@/lib/viewDefinitions/labResults';
import { medications } from '@/lib/viewDefinitions/medications';
import { patientDetails } from '@/lib/viewDefinitions/patientDetails';
import { runViewDefinition } from '@/lib/viewDefinitions/runViewDefinition';

export async function POST(req: Request) {
  const session = await getSession();
  if (!session?.accessToken) {
    return new Response('Unauthorized', { status: 401 });
  }

  const { messages } = await req.json();

  const agent = new ToolLoopAgent({
    // You can swap the model provider below. Examples:
    // model: openai('gpt-5'),
    model: anthropic('claude-sonnet-4-6'),
    instructions:
      "You are a helpful health records assistant. Answer questions about the patient's clinical records (lab results, medications, conditions, clinical notes), claims, demographics, and insurance coverage. Records can come from health plans, provider EHRs, and the TEFCA network. Quote values with units, reference ranges, and dates as returned. Be concise and translate medical jargon into plain language. Do not diagnose or recommend treatment changes.",
    tools: {
      search_records: tool({
        description:
          "Search the patient's claims and explanation of benefits (EOB) records including diagnoses, procedures, costs, and providers",
        inputSchema: z.object({}),
        execute: async () =>
          runViewDefinition(session.accessToken, eobDetailsUnified),
      }),
      search_patient: tool({
        description:
          "Search the patient's demographic information including name, date of birth, gender, address, and contact details",
        inputSchema: z.object({}),
        execute: async () =>
          runViewDefinition(session.accessToken, patientDetails),
      }),
      search_coverage: tool({
        description:
          "Search the patient's insurance coverage information including plan details, subscriber info, payor, and network",
        inputSchema: z.object({}),
        execute: async () =>
          runViewDefinition(session.accessToken, coverageDetails),
      }),
      search_labs: tool({
        description:
          "Search the patient's lab results including test names, LOINC codes, values, units, reference ranges, abnormal flags, and dates",
        inputSchema: z.object({}),
        execute: async () => runViewDefinition(session.accessToken, labResults),
      }),
      search_medications: tool({
        description:
          "Search the patient's prescribed medications including RxNorm codes, status, dosage instructions, prescriber, and dates",
        inputSchema: z.object({}),
        execute: async () =>
          runViewDefinition(session.accessToken, medications),
      }),
      search_conditions: tool({
        description:
          "Search the patient's diagnoses and problem list including ICD-10 and SNOMED codes, clinical status, and onset dates",
        inputSchema: z.object({}),
        execute: async () => runViewDefinition(session.accessToken, conditions),
      }),
      search_clinical_notes: tool({
        description:
          "Search the patient's clinical documents such as visit notes and discharge summaries, including type, author, date, and title",
        inputSchema: z.object({}),
        execute: async () =>
          runViewDefinition(session.accessToken, clinicalNotes),
      }),
    },
  });

  return createAgentUIStreamResponse({
    agent,
    uiMessages: messages,
  });
}
