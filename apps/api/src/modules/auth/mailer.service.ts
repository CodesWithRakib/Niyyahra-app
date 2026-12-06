import { Injectable } from "@nestjs/common";
import nodemailer, { type Transporter } from "nodemailer";
import { EnvService } from "../../config/env.js";

@Injectable()
export class MailerService {
  private readonly transporter: Transporter;
  private readonly fromAddress: string;

  constructor(envService: EnvService) {
    this.fromAddress = envService.get("SMTP_FROM");
    this.transporter = nodemailer.createTransport({
      host: envService.get("SMTP_HOST"),
      port: envService.get("SMTP_PORT"),
      secure: false,
      ignoreTLS: envService.get("NODE_ENV") !== "production",
    });
  }

  async sendOtpEmail(toEmail: string, otp: string): Promise<void> {
    await this.transporter.sendMail({
      from: this.fromAddress,
      to: toEmail,
      subject: "Your NIYYAHRA verification code",
      text: [
        "As-salamu alaykum,",
        "",
        `Your NIYYAHRA verification code is: ${otp}`,
        "",
        "This code expires in 10 minutes. If you did not request this code, you may ignore this email.",
      ].join("\n"),
    });
  }
}
