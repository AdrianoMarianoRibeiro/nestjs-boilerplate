import { describe, it, expect, beforeEach, vi } from "vitest";
import { WelcomeProcessor } from "./welcome.processor";
import { MailService } from "../mail.service";
import { Job } from "bullmq";

describe("WelcomeProcessor", () => {
  let sut: WelcomeProcessor;
  let mailService: MailService;

  beforeEach(() => {
    mailService = {
      sendWelcome: vi.fn().mockResolvedValue(undefined),
    } as unknown as MailService;
    sut = new WelcomeProcessor(mailService);
  });

  it("should call mailService.sendWelcome with job data", async () => {
    const job = {
      data: { email: "user@example.com", name: "Jane" },
    } as Job<{ email: string; name: string }>;

    await sut.process(job);

    expect(mailService.sendWelcome).toHaveBeenCalledWith(
      "user@example.com",
      "Jane",
    );
  });
});
