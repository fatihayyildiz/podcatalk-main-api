import { MigrationInterface, QueryRunner } from 'typeorm';

export class ConnectUserToSubscription1747582880582
  implements MigrationInterface
{
  name = 'ConnectUserToSubscription1747582880582';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "user" ADD "subscriptionId" uuid NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "user" ADD CONSTRAINT "FK_f1d3ffb910b5c1a9052df7c1833" FOREIGN KEY ("subscriptionId") REFERENCES "subscription"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "user" DROP CONSTRAINT "FK_f1d3ffb910b5c1a9052df7c1833"`,
    );
    await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "subscriptionId"`);
  }
}
