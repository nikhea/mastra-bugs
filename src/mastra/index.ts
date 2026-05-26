import { Mastra } from "@mastra/core/mastra";
import { PinoLogger } from "@mastra/loggers";
import { LibSQLStore } from "@mastra/libsql";
import { DuckDBStore } from "@mastra/duckdb";
import { MastraCompositeStore } from "@mastra/core/storage";
import {
  Observability,
  MastraStorageExporter,
  MastraPlatformExporter,
  SensitiveDataFilter,
} from "@mastra/observability";
import { weatherWorkflow } from "./workflows/weather-workflow";
import { weatherAgent } from "./agents/weather-agent";
import {
  toolCallAppropriatenessScorer,
  completenessScorer,
  translationScorer,
} from "./scorers/weather-scorer";
import { MastraEditor } from "@mastra/editor";

const editor = new MastraEditor({});

export const mastra = new Mastra({
  workflows: { weatherWorkflow },
  agents: { weatherAgent },
  scorers: {
    toolCallAppropriatenessScorer,
    completenessScorer,
    translationScorer,
  },
  editor,
  storage: new MastraCompositeStore({
    id: "composite-storage",
    default: new LibSQLStore({
      id: "mastra-storage",
      url: "file:./mastra.db",
    }),
    domains: {
      observability: await new DuckDBStore().getStore("observability"),
    },
  }),
  logger: new PinoLogger({
    name: "Mastra",
    level: "info",
  }),
  observability: new Observability({
    configs: {
      default: {
        serviceName: "mastra",
        exporters: [
          new MastraStorageExporter(), // Persists observability events to Mastra Storage
          new MastraPlatformExporter(), // Sends observability events to Mastra Platform (if MASTRA_PLATFORM_ACCESS_TOKEN is set)
        ],
        spanOutputProcessors: [
          new SensitiveDataFilter(), // Redacts sensitive data like passwords, tokens, keys
        ],
      },
    },
  }),
});

async function memoryAgent() {
  const agent = mastra.getAgent("weatherAgent");

  const memory = await agent.getMemory();

  const threads = await memory?.listThreads({});

  const thread = await memory?.getThreadById({
    threadId: "cd768c51-e006-4e9c-9dfb-d23908b0da8e",
  });

  console.log({ threads });

  const updateThread = await memory?.storage.stores?.memory?.updateThread({
    id: "cd768c51-e006-4e9c-9dfb-d23908b0da8e",
    title: "gold book conversations",
    metadata: {
      sit: "gold book pdf document understanding",
    },
  });

  // const updateThread =  await memory.updateThread({

  //   id: "cd768c51-e006-4e9c-9dfb-d23908b0da8e",
  //   title: "gold book conversations",
  //   metadata: {
  //     sit: "gold book pdf document understanding",
  //   },
  // })

  console.log({ updateThread });
}

await memoryAgent();
