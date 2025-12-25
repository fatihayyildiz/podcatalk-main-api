export type MailConfig = {
  provider: 'smtp' | 'mailersend';
  port: number;
  host?: string;
  user?: string;
  password?: string;
  defaultEmail?: string;
  defaultName?: string;
  ignoreTLS: boolean;
  secure: boolean;
  requireTLS: boolean;
  mailersend?: {
    apiKey?: string;
    fromEmail?: string;
    fromName?: string;
  };
};
