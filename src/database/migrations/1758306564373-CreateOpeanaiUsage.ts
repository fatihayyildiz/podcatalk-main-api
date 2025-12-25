import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateOpeanaiUsage1758306564373 implements MigrationInterface {
  name = 'CreateOpeanaiUsage1758306564373';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "opeanai_usage" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_7baf8a461b3786b6c7d05ddea48" PRIMARY KEY ("id"))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "opeanai_usage"`);
  }
}
