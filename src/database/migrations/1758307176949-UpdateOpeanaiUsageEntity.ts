import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateOpeanaiUsageEntity1758307176949
  implements MigrationInterface
{
  name = 'UpdateOpeanaiUsageEntity1758307176949';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "opeanai_usage" ADD "userId" integer NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "opeanai_usage" ADD "podcastCount" integer NOT NULL DEFAULT '0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "opeanai_usage" ADD "conversationTokens" bigint NOT NULL DEFAULT '0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "opeanai_usage" ADD "audioHours" numeric(10,2) NOT NULL DEFAULT '0'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_4d9339bcb310c6e59d94cee1c4" ON "opeanai_usage" ("userId") `,
    );
    await queryRunner.query(
      `ALTER TABLE "opeanai_usage" ADD CONSTRAINT "FK_4d9339bcb310c6e59d94cee1c4a" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "opeanai_usage" DROP CONSTRAINT "FK_4d9339bcb310c6e59d94cee1c4a"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_4d9339bcb310c6e59d94cee1c4"`,
    );
    await queryRunner.query(
      `ALTER TABLE "opeanai_usage" DROP COLUMN "audioHours"`,
    );
    await queryRunner.query(
      `ALTER TABLE "opeanai_usage" DROP COLUMN "conversationTokens"`,
    );
    await queryRunner.query(
      `ALTER TABLE "opeanai_usage" DROP COLUMN "podcastCount"`,
    );
    await queryRunner.query(`ALTER TABLE "opeanai_usage" DROP COLUMN "userId"`);
  }
}
