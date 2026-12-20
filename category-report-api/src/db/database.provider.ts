import {Pool} from 'pg';
import { ConfigService } from '@nestjs/config';

export const databaseProvider = {
    provide: 'DATABASE_POOL',

    inject: [ConfigService],

    useFactory: (configService: ConfigService): Pool => {
        const pool = new Pool({
            connectionString: configService.getOrThrow<string>('DB_URL'),
            max: 10, // maximum number of clients in the pool
            idleTimeoutMillis: 30000, // close idle clients after 30 seconds
            connectionTimeoutMillis: 2000, // return an error after 2 seconds if connection could not be established
        })

        pool.on('error', (err) => {
            console.error('Erro no pool de conexões', err);
        });
        
        return pool;
    }
}