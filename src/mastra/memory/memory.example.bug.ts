import type { Mastra } from "@mastra/core/mastra";

export async function memoryAgent(mastra: Mastra) {
  const agent = mastra.getAgent("weatherAgent");

  const memory = await agent.getMemory();

  const threadss = await memory?.listThreads({});

  const latestThread = threadss?.threads[0];

  const thread = await memory?.getThreadById({
    threadId: latestThread?.id!,
  });

  console.log({ thread });

  const updateThread = await memory?.storage.stores?.memory?.updateThread({
    id: thread?.id!,
    title: "weather in New York",
    metadata: {
      purpose: "cheack the weather in New York",
    },
  });

  // Expected API

  // const updateThread =  await memory.updateThread({

  //   id: thread?.id,
  //   title: "gold book conversations",
  //   metadata: {
  //     purpose: "gold book pdf document understanding",
  //   },
  // })

  console.log({ updateThread });
}
