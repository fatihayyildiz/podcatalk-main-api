import { MigrationInterface, QueryRunner } from 'typeorm';

export class ConversationTitle1743881406089 implements MigrationInterface {
  name = 'ConversationTitle1743881406089';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "conversation" ADD "title" character varying`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "conversation" DROP COLUMN "title"`);
  }
}
