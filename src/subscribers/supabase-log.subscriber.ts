import { Injectable, Inject, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { SupabaseClient, RealtimeChannel } from '@supabase/supabase-js';
import { PUBLISHER_ACTION, PUBLISHER_ROOM_NAME } from 'dtos/publisher.dto';
import { ActionLogService } from 'services/action-log.service';

@Injectable()
export class SupabaseLogSubscriber implements OnModuleInit, OnModuleDestroy {
  private channel: RealtimeChannel;

  constructor(
    @Inject('SUPABASE_CLIENT') private readonly supabase: SupabaseClient,
    private readonly actionLogService: ActionLogService,
  ) {}

  onModuleInit() {
    const topic = `room:${PUBLISHER_ROOM_NAME.NEW_LOG_ENTRIES}`;
    
    console.log(`[Log Auditor] Initializing channel hook: ${topic}`);

    this.channel = this.supabase.channel(topic, {
      config: {
        broadcast: { self: true },
      },
    });

    this.channel
      .on('broadcast', { event: PUBLISHER_ACTION.CREATE_LOG_ENTRY }, (response) => {
        this.processIncomingLog(response.payload);
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log(`[Log Auditor] Online and listening for logs on: ${topic}`);
        } else if (status === 'CHANNEL_ERROR') {
          console.error(`[Log Auditor] Failed to connect to channel: ${topic}`);
        }
      });
  }

    private async processIncomingLog(payload: any) {
        await this.actionLogService.insert(PUBLISHER_ACTION.CREATE_LOG_ENTRY, payload);
    }

  onModuleDestroy() {
    if (this.channel) {
      this.supabase.removeChannel(this.channel);
      console.log('[Log Auditor] Disconnected from log channel.');
    }
  }
}