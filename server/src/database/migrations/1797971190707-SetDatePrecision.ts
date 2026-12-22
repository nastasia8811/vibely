import type { MigrationInterface, QueryRunner } from 'typeorm'

export class SetDatePrecision1797971190707 implements MigrationInterface {
  name = 'SetDatePrecision1797971190707'

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."IDX_461f7155bd2bed0ae06d89a69f"`)
    await queryRunner.query(
      `ALTER TABLE "messages" ALTER COLUMN "createdAt" TYPE TIMESTAMP(3) WITH TIME ZONE`
    )
    await queryRunner.query(`DROP INDEX "public"."IDX_65d5fbf616c25e628a12898e68"`)
    await queryRunner.query(
      `ALTER TABLE "posts" ALTER COLUMN "createdAt" TYPE TIMESTAMP(3) WITH TIME ZONE`
    )
    await queryRunner.query(
      `CREATE INDEX "IDX_461f7155bd2bed0ae06d89a69f" ON "messages"  ("senderId", "recipientId", "createdAt") `
    )
    await queryRunner.query(
      `CREATE INDEX "IDX_65d5fbf616c25e628a12898e68" ON "posts"  ("authorId", "createdAt") `
    )
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."IDX_65d5fbf616c25e628a12898e68"`)
    await queryRunner.query(`DROP INDEX "public"."IDX_461f7155bd2bed0ae06d89a69f"`)
    await queryRunner.query(
      `ALTER TABLE "posts" ALTER COLUMN "createdAt" TYPE TIMESTAMP(6) WITH TIME ZONE`
    )
    await queryRunner.query(
      `CREATE INDEX "IDX_65d5fbf616c25e628a12898e68" ON "posts" USING btree ("authorId", "createdAt") `
    )
    await queryRunner.query(
      `ALTER TABLE "messages" ALTER COLUMN "createdAt" TYPE TIMESTAMP(6) WITH TIME ZONE`
    )
    await queryRunner.query(
      `CREATE INDEX "IDX_461f7155bd2bed0ae06d89a69f" ON "messages" USING btree ("createdAt", "recipientId", "senderId") `
    )
  }
}
