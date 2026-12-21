import { Module, Inject, OnModuleDestroy } from '@nestjs/common';
import { databaseProvider } from './database.provider';
import { Pool } from 'pg';

@Module({
  providers: [databaseProvider],
  exports: [databaseProvider],
})

export class DatabaseModule implements OnModuleDestroy {
  constructor(
      @Inject('DATABASE_POOL')
      private readonly pool: Pool,
    ) {}
    
  async onModuleDestroy() {
    await this.pool.end()
  }
}
