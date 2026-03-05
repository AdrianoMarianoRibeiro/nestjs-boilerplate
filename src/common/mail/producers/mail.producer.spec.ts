import { describe, it, expect, beforeEach, vi } from "vitest";
import { WelcomeProducer } from "./welcome.producer";
import { Queue } from "bullmq";

describe("MailProducer", () => {
  let sut: WelcomeProducer;
  let queue: Queue;

  beforeEach(() => {
    queue = {
      add: vi.fn().mockResolvedValue(undefined),
    } as unknown as Queue;
    sut = new WelcomeProducer(queue);
  });

  it("should add welcome job to queue with email and name", async () => {
    await sut.sendWelcome("user@example.com", "John");

    expect(queue.add).toHaveBeenCalledWith("welcome", {
      email: "user@example.com",
      name: "John",
    });
  });
});
