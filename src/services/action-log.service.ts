import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { ActionLog } from "database/log-db-entities/action-log.entity";
import { DataSource } from "typeorm";

@Injectable()
export class ActionLogService {
    constructor(
        @InjectDataSource('log_db')
        private readonly dataSource: DataSource
    ) {}

    async insert(eventName: string, payload: any) {
        try {
            await this.dataSource.getRepository(ActionLog).insert({
                action: eventName,
                data: payload,
            })
        } catch (e) {
            throw e;
        }
    }
}