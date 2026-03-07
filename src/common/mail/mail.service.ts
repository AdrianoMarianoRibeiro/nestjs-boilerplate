import { Injectable } from "@nestjs/common";
import * as postmark from "postmark";
import { EnvService } from "../env/env.service";

@Injectable()
export class MailService {
  private client: postmark.ServerClient;

  constructor(private env: EnvService) {
    this.client = new postmark.ServerClient(this.env.get("POSTMARK_API_KEY"));
  }

  async sendWelcome(email: string, name: string) {
    await this.client.sendEmailWithTemplate({
      From: `${this.env.get("POSTMARK_FROM_NAME")} <${this.env.get("POSTMARK_FROM_EMAIL")}>`,
      To: email,
      TemplateAlias: "welcome-admin-eid",
      TemplateModel: { name, email },
    });
  }

  async sendResetPassword(email: string, name: string, resetLink: string) {
    await this.client.sendEmailWithTemplate({
      From: `${this.env.get("POSTMARK_FROM_NAME")} <${this.env.get("POSTMARK_FROM_EMAIL")}>`,
      To: email,
      TemplateAlias: "reset-password-admin-eid",
      TemplateModel: { name, email, resetLink },
    });
  }
}
