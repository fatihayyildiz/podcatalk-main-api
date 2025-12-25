import { MigrationInterface, QueryRunner } from 'typeorm';

export class PodcastEntity1743972072705 implements MigrationInterface {
  name = 'PodcastEntity1743972072705';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "podcast" ("content" character varying NOT NULL, "status" character varying NOT NULL, "title" character varying, "id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "userId" integer NOT NULL, CONSTRAINT "PK_8938ce8558ac308bea99f4360e2" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "conversation" ADD "podcastId" uuid NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "conversation" ADD CONSTRAINT "FK_c12c7c6ce615d4689e581ecd8e0" FOREIGN KEY ("podcastId") REFERENCES "podcast"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "podcast" ADD CONSTRAINT "FK_698129433db3f69113849a9f256" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "podcast" DROP CONSTRAINT "FK_c0ba738822cee07fc916238616e"`,
    );
    await queryRunner.query(
      `ALTER TABLE "conversation" DROP CONSTRAINT "FK_a1a24e037276b0e6397e805cc34"`,
    );
    await queryRunner.query(
      `ALTER TABLE "conversation" DROP COLUMN "podcastId"`,
    );
    await queryRunner.query(`DROP TABLE "podcast"`);
  }
}
