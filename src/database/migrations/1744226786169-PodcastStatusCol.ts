import { MigrationInterface, QueryRunner } from 'typeorm';

export class PodcastStatusCol1744226786169 implements MigrationInterface {
  name = 'PodcastStatusCol1744226786169';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "podcast" DROP COLUMN "status"`);
    await queryRunner.query(
      `CREATE TYPE "public"."podcast_status_enum" AS ENUM('PUBLISHED', 'DRAFT', 'INACTIVE')`,
    );
    await queryRunner.query(
      `ALTER TABLE "podcast" ADD "status" "public"."podcast_status_enum" NOT NULL DEFAULT 'DRAFT'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "podcast" DROP COLUMN "status"`);
    await queryRunner.query(`DROP TYPE "public"."podcast_status_enum"`);
    await queryRunner.query(
      `ALTER TABLE "podcast" ADD "status" character varying NOT NULL`,
    );
  }
}
