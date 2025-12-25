import { MigrationInterface, QueryRunner } from 'typeorm';

export class NewPodcastStatusDelete1758909939305 implements MigrationInterface {
  name = 'NewPodcastStatusDelete1758909939305';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TYPE "public"."podcast_status_enum" RENAME TO "podcast_status_enum_old"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."podcast_status_enum" AS ENUM('PUBLISHED', 'DRAFT', 'INACTIVE', 'DELETED')`,
    );
    await queryRunner.query(
      `ALTER TABLE "podcast" ALTER COLUMN "status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TABLE "podcast" ALTER COLUMN "status" TYPE "public"."podcast_status_enum" USING "status"::"text"::"public"."podcast_status_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "podcast" ALTER COLUMN "status" SET DEFAULT 'DRAFT'`,
    );
    await queryRunner.query(`DROP TYPE "public"."podcast_status_enum_old"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."podcast_status_enum_old" AS ENUM('PUBLISHED', 'DRAFT', 'INACTIVE')`,
    );
    await queryRunner.query(
      `ALTER TABLE "podcast" ALTER COLUMN "status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TABLE "podcast" ALTER COLUMN "status" TYPE "public"."podcast_status_enum_old" USING "status"::"text"::"public"."podcast_status_enum_old"`,
    );
    await queryRunner.query(
      `ALTER TABLE "podcast" ALTER COLUMN "status" SET DEFAULT 'DRAFT'`,
    );
    await queryRunner.query(`DROP TYPE "public"."podcast_status_enum"`);
    await queryRunner.query(
      `ALTER TYPE "public"."podcast_status_enum_old" RENAME TO "podcast_status_enum"`,
    );
  }
}
